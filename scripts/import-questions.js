import { createHash } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { validateJson } from '../src/js/utils/jsonValidator.js';

const BATCH_SIZE = 250;
const ALLOWED_OPTION_LETTERS = new Set(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMPORT_ROOT = path.join(PROJECT_ROOT, 'local-questions');

export function mapQuestionForImport(question, { certificationId, domainId, sourceKey }) {
  const optionLetters = question.alternativas.map(option => {
    const letter = option.id.trim().toUpperCase();
    if (!ALLOWED_OPTION_LETTERS.has(letter)) {
      throw new Error(`ID de alternativa "${option.id}" não é válido para o banco. Use A-H.`);
    }
    return letter;
  });

  if (new Set(optionLetters).size !== optionLetters.length) {
    throw new Error('A questão tem IDs de alternativas duplicados após normalização para A-H.');
  }

  const correctLetters = question.respostasCorretas.map(answer => answer.trim().toUpperCase());
  if (new Set(correctLetters).size !== correctLetters.length) {
    throw new Error('A questão contém respostas corretas duplicadas.');
  }
  if (correctLetters.some(answer => !optionLetters.includes(answer))) {
    throw new Error('A questão referencia uma resposta correta que não existe nas alternativas A-H.');
  }
  if (question.tipo === 'unica' && correctLetters.length !== 1) {
    throw new Error('Questões do tipo "unica" precisam ter exatamente uma resposta correta.');
  }

  const difficulty = question.difficulty || 'medium';
  if (!['easy', 'medium', 'hard'].includes(difficulty)) {
    throw new Error(`Dificuldade inválida "${difficulty}". Use easy, medium ou hard.`);
  }

  return {
    question: {
      source_key: sourceKey,
      certification_id: certificationId,
      domain_id: domainId,
      question_text: question.enunciado,
      explanation: question.explicacao || '',
      question_type: question.tipo === 'multipla' ? 'multiple' : 'single',
      difficulty,
      is_active: true
    },
    options: question.alternativas.map((option, index) => ({
      option_letter: optionLetters[index],
      option_text: option.texto,
      is_correct: question.tipo === 'unica' && correctLetters.includes(optionLetters[index])
    })),
    correctLetters
  };
}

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

export function getQuestionDomainSlug(question, packageDomainSlug = null) {
  if (packageDomainSlug && question.dominio && question.dominio !== packageDomainSlug) {
    throw new Error(
      `dominio "${question.dominio}" não corresponde à pasta "${packageDomainSlug}".`
    );
  }
  return question.dominio || packageDomainSlug;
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

function makeSourceKey(filePath, questionId, certificationCode) {
  const identity = `${certificationCode}:${filePath}:${String(questionId)}`;
  return `json-v1:${createHash('sha256').update(identity).digest('hex')}`;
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
    const questions = content.questoes.map(question => {
      let questionDomainSlug;
      try {
        questionDomainSlug = getQuestionDomainSlug(question, domainSlug);
      } catch (error) {
        throw new Error(`${filePath}, questão ${question.id}: ${error.message}`);
      }

      const sourceKey = makeSourceKey(relativePath, question.id, certificationCode);
      try {
        return {
          sourceKey,
          domainSlug: questionDomainSlug,
          ...mapQuestionForImport(question, {
            certificationId: null,
            domainId: null,
            sourceKey
          })
        };
      } catch (error) {
        throw new Error(`${filePath}, questão ${question.id}: ${error.message}`);
      }
    });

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
  const idBySourceKey = new Map();

  for (const batch of chunk(preparedQuestions)) {
    const { data, error } = await client
      .from('questions')
      .upsert(batch.map(item => item.question), { onConflict: 'source_key' })
      .select('id, source_key');
    if (error) throw new Error(`Falha ao gravar questões: ${error.message}`);
    for (const row of data) idBySourceKey.set(row.source_key, row.id);
  }
  if (idBySourceKey.size !== preparedQuestions.length) {
    throw new Error('O Supabase não retornou o ID de todas as questões atualizadas.');
  }

  const questionIds = [...idBySourceKey.values()];
  for (const idBatch of chunk(questionIds)) {
    for (const table of ['question_options', 'question_alternatives']) {
      const { error } = await client.from(table).delete().in('question_id', idBatch);
      if (error) throw new Error(`Falha ao atualizar ${table}: ${error.message}`);
    }
  }

  const optionRows = [];
  const alternativeRows = [];
  for (const item of preparedQuestions) {
    const questionId = idBySourceKey.get(item.sourceKey);
    optionRows.push(...item.options.map(option => ({ ...option, question_id: questionId })));
    if (item.question.question_type === 'multiple') {
      alternativeRows.push({
        question_id: questionId,
        correct_options: item.correctLetters
      });
    }
  }

  for (const batch of chunk(optionRows)) {
    const { error } = await client.from('question_options').insert(batch);
    if (error) throw new Error(`Falha ao gravar alternativas: ${error.message}`);
  }
  for (const batch of chunk(alternativeRows)) {
    const { error } = await client.from('question_alternatives').insert(batch);
    if (error) throw new Error(`Falha ao gravar gabaritos de múltipla escolha: ${error.message}`);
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
