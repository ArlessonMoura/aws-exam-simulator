import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { validateJson } from '../src/js/utils/jsonValidator.js';
import {
  getQuestionDomainSlug,
  makeSourceKeyCandidates,
  mapQuestionForImport
} from '../supabase/functions/_shared/questionImport.js';

const BATCH_SIZE = 250;
const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMPORT_ROOT = path.join(PROJECT_ROOT, 'local-questions');

export { getQuestionDomainSlug, mapQuestionForImport };

function parseArgs(argv) {
  const options = { apply: false };
  for (const argument of argv) {
    if (argument === '--apply') {
      options.apply = true;
    } else {
      throw new Error(`Opção desconhecida: ${argument}`);
    }
  }
  return options;
}

export function getImportScope(relativeFilePath) {
  const pathParts = relativeFilePath.split(/[\\/]/);
  if (pathParts.length < 2) {
    throw new Error(`Coloque o JSON dentro de uma pasta de certificação: ${relativeFilePath}`);
  }

  const certificationCode = pathParts[0].toUpperCase();
  if (!/^[A-Z0-9]+-[A-Z]\d{2}$/.test(certificationCode)) {
    throw new Error(`Pasta de certificação inválida "${pathParts[0]}" em ${relativeFilePath}.`);
  }

  return {
    certificationCode,
    domainSlug: pathParts.length >= 3 ? pathParts[1] : null
  };
}

async function findJsonFiles() {
  const files = [];
  await stat(IMPORT_ROOT);

  const visit = async directory => {
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        await visit(entryPath);
      } else if (entry.isFile() && path.extname(entry.name).toLowerCase() === '.json') {
        files.push({
          filePath: entryPath,
          ...getImportScope(path.relative(IMPORT_ROOT, entryPath))
        });
      }
    }
  };

  await visit(IMPORT_ROOT);
  return files;
}

async function readAndValidatePackages(files) {
  const packages = [];
  const validationErrors = [];

  for (const file of files) {
    const { filePath, certificationCode, domainSlug } = file;
    let content;
    try {
      content = JSON.parse(await readFile(filePath, 'utf8'));
    } catch (error) {
      validationErrors.push(`${filePath}: JSON inválido: ${error.message}`);
      continue;
    }

    let validation;
    try {
      validation = validateJson(content);
    } catch (error) {
      validationErrors.push(`${filePath}: estrutura inválida: ${error.message}`);
      continue;
    }
    if (!validation.valid) {
      validationErrors.push(`${filePath}:\n  ${validation.errors.join('\n  ')}`);
      continue;
    }
    for (const warning of validation.warnings) {
      console.warn(`${filePath}: ${warning}`);
    }

    const relativePath = path.relative(IMPORT_ROOT, filePath).split(path.sep).join('/');
    const questions = [];
    for (const question of content.questoes) {
      let questionDomainSlug;
      try {
        questionDomainSlug = getQuestionDomainSlug(question, domainSlug);
      } catch (error) {
        throw new Error(`${filePath}, questão ${question.id}: ${error.message}`);
      }

      const sourceKeyCandidates = await makeSourceKeyCandidates(
        certificationCode,
        relativePath,
        path.basename(relativePath),
        question.id,
        questionDomainSlug
      );
      const sourceKey = sourceKeyCandidates[0];
      try {
        questions.push({
          sourceKey,
          sourceKeyCandidates,
          sourceFileName: path.basename(relativePath),
          sourceQuestionId: question.id,
          domainSlug: questionDomainSlug,
          ...mapQuestionForImport(question, {
            certificationId: null,
            domainId: null,
            sourceKey
          })
        });
      } catch (error) {
        throw new Error(`${filePath}, questão ${question.id}: ${error.message}`);
      }
    }

    packages.push({ filePath, certificationCode, domainSlug, questions });
  }

  if (validationErrors.length > 0) {
    throw new Error(`Nenhum dado foi enviado. Corrija estes problemas:\n${validationErrors.join('\n')}`);
  }
  if (packages.length === 0) {
    throw new Error('Não encontrei arquivos JSON válidos para importar.');
  }

  return packages;
}

function chunk(items, size = BATCH_SIZE) {
  const batches = [];
  for (let index = 0; index < items.length; index += size) {
    batches.push(items.slice(index, index + size));
  }
  return batches;
}

function groupPackages(packages) {
  const groups = new Map();
  for (const questionPackage of packages) {
    const key = `${questionPackage.certificationCode}:${questionPackage.domainSlug || ''}`;
    if (!groups.has(key)) {
      groups.set(key, {
        certificationCode: questionPackage.certificationCode,
        domainSlug: questionPackage.domainSlug,
        packages: []
      });
    }
    groups.get(key).packages.push(questionPackage);
  }
  return [...groups.values()];
}

async function resolveGroup(client, group) {
  const { data: certification, error: certificationError } = await client
    .from('certifications')
    .select('id, code')
    .eq('code', group.certificationCode)
    .single();
  if (certificationError) {
    throw new Error(`Certificação ${group.certificationCode} não encontrada: ${certificationError.message}`);
  }

  const { data: domains, error: domainsError } = await client
    .from('domains')
    .select('id, domain_id')
    .eq('certification_id', certification.id);
  if (domainsError) {
    throw new Error(`Falha ao carregar domínios de ${group.certificationCode}: ${domainsError.message}`);
  }

  const domainIdBySlug = new Map((domains || []).map(domain => [domain.domain_id, domain.id]));
  const requestedSlugs = new Set(
    group.packages.flatMap(questionPackage =>
      questionPackage.questions.map(question => question.domainSlug).filter(Boolean)
    )
  );
  for (const domainSlug of requestedSlugs) {
    if (!domainIdBySlug.has(domainSlug)) {
      throw new Error(`Domínio "${domainSlug}" não encontrado em ${group.certificationCode}.`);
    }
  }

  return { ...group, certification, domainIdBySlug };
}

async function importPackages(client, group) {
  const { certification, domainIdBySlug } = group;
  const preparedQuestions = group.packages.flatMap(questionPackage =>
    questionPackage.questions.map(item => ({
      ...item,
      question: {
        ...item.question,
        certification_id: certification.id,
        domain_id: item.domainSlug ? domainIdBySlug.get(item.domainSlug) : null
      }
    }))
  );
  const candidateKeys = [...new Set(preparedQuestions.flatMap(item => item.sourceKeyCandidates))];
  const existingSourceKeys = new Set();
  for (const keyBatch of chunk(candidateKeys, 75)) {
    const { data, error } = await client
      .from('questions')
      .select('source_key')
      .in('source_key', keyBatch);
    if (error) throw new Error(`Falha ao conferir chaves de origem existentes: ${error.message}`);
    for (const row of data || []) existingSourceKeys.add(row.source_key);
  }
  for (const item of preparedQuestions) {
    const matches = [...new Set(item.sourceKeyCandidates.filter(key => existingSourceKeys.has(key)))];
    if (matches.length > 1) {
      throw new Error(
        `A questão ${item.sourceQuestionId} do arquivo ${item.sourceFileName} corresponde a mais de uma chave de origem. Resolva a duplicidade antes de reimportar.`
      );
    }
    if (matches.length === 1) {
      item.sourceKey = matches[0];
      item.question.source_key = matches[0];
    }
  }

  for (const batch of chunk(preparedQuestions)) {
    const { data, error } = await client.rpc('admin_import_question_batch', {
      p_rows: batch
    });
    if (error) throw new Error(`Falha ao importar lote de questões: ${error.message}`);
    if (data !== batch.length) {
      throw new Error('O Supabase confirmou uma quantidade inesperada de questões importadas.');
    }
  }

  return {
    certificationCode: certification.code,
    questionCount: preparedQuestions.length,
    domainCounts: preparedQuestions.reduce((counts, item) => {
      const slug = item.domainSlug || 'sem domínio';
      counts.set(slug, (counts.get(slug) || 0) + 1);
      return counts;
    }, new Map())
  };
}

export async function main(argv = process.argv.slice(2)) {
  const options = parseArgs(argv);
  const files = await findJsonFiles();
  if (files.length === 0) {
    console.log(`Nenhum JSON encontrado em ${path.relative(PROJECT_ROOT, IMPORT_ROOT)}.`);
    console.log('Coloque arquivos em local-questions/<CERTIFICACAO>/<DOMINIO>/ ou na pasta da certificação.');
    return;
  }
  const packages = await readAndValidatePackages(files);
  const groups = groupPackages(packages);
  const questionCount = packages.reduce((sum, item) => sum + item.questions.length, 0);

  console.log(`Arquivos JSON válidos: ${files.length}`);
  console.log(`Questões validadas: ${questionCount}`);
  for (const group of groups) {
    const domainCounts = new Map();
    for (const questionPackage of group.packages) {
      for (const question of questionPackage.questions) {
        const slug = question.domainSlug || 'sem domínio';
        domainCounts.set(slug, (domainCounts.get(slug) || 0) + 1);
      }
    }
    for (const [domainSlug, count] of domainCounts) {
      console.log(
        `${group.certificationCode} / ${domainSlug}: ` +
        `${group.packages.length} arquivo(s), ${count} questão(ões)`
      );
    }
  }

  if (!options.apply) {
    console.log('Prévia somente: nenhuma alteração foi feita. Use --apply para importar.');
    return;
  }

  const projectUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!projectUrl || !serviceRoleKey) {
    throw new Error(
      'Para importar, defina VITE_SUPABASE_URL (ou SUPABASE_URL) e ' +
      'SUPABASE_SECRET_KEY (ou SUPABASE_SERVICE_ROLE_KEY) no arquivo .env.import local.'
    );
  }

  const client = createClient(projectUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  const resolvedGroups = [];
  for (const group of groups) {
    resolvedGroups.push(await resolveGroup(client, group));
  }
  for (const group of resolvedGroups) {
    const result = await importPackages(client, group);
    console.log(
      `Importadas ${result.questionCount} questões para ${result.certificationCode}.`
    );
    for (const [domainSlug, count] of result.domainCounts) {
      console.log(`  ${domainSlug}: ${count} questão(ões)`);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => {
    console.error(`Erro na importação: ${error.message}`);
    process.exitCode = 1;
  });
}
