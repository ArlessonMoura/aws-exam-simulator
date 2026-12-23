import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  makeSourceKeyCandidates,
  mapQuestionForImport,
  validateQuestionImportPackage
} from '../_shared/questionImport.js';

const ADMIN_EMAIL = 'arlessonmss@gmail.com';
const MAX_IMPORT_BYTES = 1_000_000;
const MAX_IMPORT_QUESTIONS = 250;
const SOURCE_KEY_QUERY_SIZE = 75;
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json'
};

function respond(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return respond(405, { error: 'Método não permitido.' });
  }

  const authorization = request.headers.get('Authorization');
  if (!authorization) {
    return respond(401, { error: 'Faça login para continuar.' });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error('Variáveis necessárias para a função admin-users não estão configuradas.');
    return respond(500, { error: 'O serviço administrativo não está configurado.' });
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: authorization } }
  });
  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user) {
    return respond(401, { error: 'Sessão inválida ou expirada.' });
  }
  if (user.email?.toLowerCase() !== ADMIN_EMAIL) {
    return respond(403, { error: 'Acesso restrito à conta administradora.' });
  }

  let payload: unknown;
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_IMPORT_BYTES + 100_000) {
    return respond(413, { error: 'A solicitação excede o limite permitido para importação.' });
  }
  try {
    payload = await request.json();
  } catch {
    return respond(400, { error: 'Corpo da solicitação inválido.' });
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return respond(400, { error: 'Corpo da solicitação inválido.' });
  }

  const body = payload as Record<string, unknown>;
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  if (body.action === 'import-questions') {
    const certificationId = body.certificationId;
    const sourceFile = body.sourceFile;
    const packageData = body.package;
    if (typeof certificationId !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(certificationId)) {
      return respond(400, { error: 'Selecione uma certificação válida.' });
    }
    if (typeof sourceFile !== 'string' || sourceFile.length > 120 ||
        /[\/\\\u0000-\u001f]/.test(sourceFile) || !/\.json$/i.test(sourceFile)) {
      return respond(400, { error: 'Nome de arquivo JSON inválido.' });
    }

    let packageSize: number;
    try {
      packageSize = new TextEncoder().encode(JSON.stringify(packageData)).length;
    } catch {
      return respond(400, { error: 'Pacote de questões inválido.' });
    }
    if (packageSize > MAX_IMPORT_BYTES) {
      return respond(413, { error: 'O pacote JSON deve ter no máximo 1 MB.' });
    }
    if (!packageData || typeof packageData !== 'object' || Array.isArray(packageData) ||
        !Array.isArray((packageData as Record<string, unknown>).questoes) ||
        ((packageData as Record<string, unknown>).questoes as unknown[]).length < 1 ||
        ((packageData as Record<string, unknown>).questoes as unknown[]).length > MAX_IMPORT_QUESTIONS) {
      return respond(400, { error: 'O pacote deve conter de 1 a 250 questões.' });
    }

    const { data: certification, error: certificationError } = await adminClient
      .from('certifications')
      .select('id, code')
      .eq('id', certificationId)
      .maybeSingle();
    if (certificationError) {
      console.error('Falha ao consultar certificação para importação:', certificationError);
      return respond(500, { error: 'Não foi possível consultar a certificação.' });
    }
    if (!certification) {
      return respond(400, { error: 'A certificação selecionada não existe.' });
    }

    const { data: domains, error: domainsError } = await adminClient
      .from('domains')
      .select('id, domain_id')
      .eq('certification_id', certificationId);
    if (domainsError) {
      console.error('Falha ao consultar domínios para importação:', domainsError);
      return respond(500, { error: 'Não foi possível consultar os domínios da certificação.' });
    }

    const validation = validateQuestionImportPackage(
      packageData,
      (domains || []).map(domain => domain.domain_id)
    );
    if (!validation.valid) {
      return respond(400, { error: 'O pacote contém erros de validação.', details: validation.errors });
    }

    const domainIdBySlug = new Map((domains || []).map(domain => [domain.domain_id, domain.id]));
    const preparedQuestions = [];
    for (const [index, question] of (packageData as { questoes: Record<string, unknown>[] }).questoes.entries()) {
      const domainId = domainIdBySlug.get(question.dominio as string);
      if (!domainId) {
        return respond(400, {
          error: `Questão ${index + 1}: domínio não pertence à certificação selecionada.`
        });
      }

      try {
        const sourceKeyCandidates = await makeSourceKeyCandidates(
          certification.code,
          `${certification.code}/${sourceFile}`,
          sourceFile,
          question.id as string | number,
          question.dominio as string
        );
        preparedQuestions.push({
          question,
          domainId,
          sourceKeyCandidates
        });
      } catch (error) {
        return respond(400, {
          error: `Questão ${index + 1}: ${error instanceof Error ? error.message : 'dados inválidos.'}`
        });
      }
    }

    const candidateKeys = [...new Set(preparedQuestions.flatMap(question => question.sourceKeyCandidates))];
    const existingSourceKeys = new Set<string>();
    for (let index = 0; index < candidateKeys.length; index += SOURCE_KEY_QUERY_SIZE) {
      const { data, error } = await adminClient
        .from('questions')
        .select('source_key')
        .in('source_key', candidateKeys.slice(index, index + SOURCE_KEY_QUERY_SIZE));
      if (error) {
        console.error('Falha ao consultar chaves de origem para importação:', error);
        return respond(500, { error: 'Não foi possível consultar os registros existentes.' });
      }
      for (const row of data || []) {
        if (row.source_key) existingSourceKeys.add(row.source_key);
      }
    }

    const rows = [];
    for (const [index, item] of preparedQuestions.entries()) {
      const matches = [...new Set(item.sourceKeyCandidates.filter(key => existingSourceKeys.has(key)))];
      if (matches.length > 1) {
        return respond(409, {
          error: `Questão ${index + 1} corresponde a mais de uma chave de origem existente. Resolva a duplicidade antes de reimportar.`
        });
      }
      const sourceKey = matches[0] || item.sourceKeyCandidates[0];
      try {
        rows.push({
          ...mapQuestionForImport(item.question, {
            certificationId,
            domainId: item.domainId,
            sourceKey
          }),
          sourceKey
        });
      } catch (error) {
        return respond(400, {
          error: `Questão ${index + 1}: ${error instanceof Error ? error.message : 'dados inválidos.'}`
        });
      }
    }

    const { data: importedCount, error: importError } = await adminClient.rpc(
      'admin_import_question_batch',
      { p_rows: rows }
    );
    if (importError) {
      console.error('Falha ao importar lote de questões:', importError);
      return respond(500, {
        error: 'Não foi possível importar o lote; nenhuma questão deste lote foi gravada.'
      });
    }
    if (importedCount !== rows.length) {
      console.error('Contagem inesperada na importação de questões:', importedCount);
      return respond(500, {
        error: 'O banco retornou uma contagem inesperada. Reimporte o mesmo arquivo para reconciliar os registros.'
      });
    }

    return respond(200, {
      success: true,
      importedCount,
      certificationCode: certification.code
    });
  }

  if (body.action === 'list') {
    const page = body.page === undefined ? 1 : Number(body.page);
    const pageSize = body.pageSize === undefined ? 25 : Number(body.pageSize);
    if (!Number.isInteger(page) || page < 1 ||
        !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
      return respond(400, { error: 'Página ou tamanho de página inválido.' });
    }

    const { data, error } = await adminClient.rpc('admin_list_user_profiles', {
      p_limit: pageSize,
      p_offset: (page - 1) * pageSize
    });
    if (error) {
      console.error('Falha ao consultar perfis administrativos:', error);
      return respond(500, { error: 'Não foi possível carregar os perfis.' });
    }

    return respond(200, { ...data, page, pageSize });
  }

  if (body.action === 'delete') {
    const userId = body.userId;
    if (typeof userId !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
      return respond(400, { error: 'Identificador de perfil inválido.' });
    }
    if (userId === user.id) {
      return respond(400, { error: 'A conta administradora não pode ser excluída por esta tela.' });
    }

    const { data: target, error: targetError } = await adminClient.auth.admin.getUserById(userId);
    if (targetError || !target.user) {
      return respond(404, { error: 'Perfil não encontrado.' });
    }
    if (target.user.email?.toLowerCase() === ADMIN_EMAIL) {
      return respond(403, { error: 'A conta administradora master não pode ser excluída.' });
    }

    const { error: deleteError } = await adminClient.auth.admin.deleteUser(userId);
    if (deleteError) {
      console.error('Falha ao excluir perfil:', deleteError);
      return respond(500, { error: 'Não foi possível excluir o perfil.' });
    }

    return respond(200, { success: true });
  }

  return respond(400, { error: 'Ação administrativa inválida.' });
});
