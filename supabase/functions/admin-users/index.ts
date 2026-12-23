import { createClient } from 'npm:@supabase/supabase-js@2';

const ADMIN_EMAIL = 'arlessonmss@gmail.com';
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
