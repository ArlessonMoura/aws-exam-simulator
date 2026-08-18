// Supabase Client Configuration
// Cliente Supabase configurado para o projeto

import { createClient } from '@supabase/supabase-js';

// Configuração do cliente Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validação de variáveis de ambiente
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Variáveis de ambiente do Supabase não configuradas');
  console.error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env');
}

// Criação do cliente Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

/**
 * Verifica se o cliente Supabase está configurado corretamente
 * @returns {boolean} - true se configurado, false caso contrário
 */
export function isSupabaseConfigured() {
  return !!(supabaseUrl && supabaseAnonKey);
}

/**
 * Obtém informações de configuração do Supabase
 * @returns {Object} - Informações de configuração
 */
export function getSupabaseConfig() {
  return {
    url: supabaseUrl,
    hasAnonKey: !!supabaseAnonKey,
    isConfigured: isSupabaseConfigured()
  };
}

/**
 * Testa a conexão com o Supabase
 * @returns {Promise<Object>} - Resultado do teste de conexão
 */
export async function testSupabaseConnection() {
  try {
    const { data, error } = await supabase
      .from('certifications')
      .select('count')
      .limit(1);

    if (error) {
      return {
        success: false,
        error: error.message,
        details: error
      };
    }

    return {
      success: true,
      message: 'Conexão com Supabase estabelecida com sucesso'
    };
  } catch (err) {
    return {
      success: false,
      error: err.message,
      details: err
    };
  }
}

/**
 * Obtém o usuário atual autenticado
 * @returns {Promise<Object|null>} - Usuário atual ou null
 */
export async function getCurrentUser() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
      console.error('Erro ao obter usuário atual:', error);
      return null;
    }

    return user;
  } catch (err) {
    console.error('Erro ao obter usuário atual:', err);
    return null;
  }
}

/**
 * Verifica se há um usuário autenticado
 * @returns {Promise<boolean>} - true se autenticado, false caso contrário
 */
export async function isAuthenticated() {
  const user = await getCurrentUser();
  return user !== null;
}

/**
 * Faz logout do usuário atual
 * @returns {Promise<Object>} - Resultado do logout
 */
export async function logout() {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: error.message
      };
    }

    return {
      success: true,
      message: 'Logout realizado com sucesso'
    };
  } catch (err) {
    return {
      success: false,
      error: err.message
    };
  }
}

/**
 * Observa mudanças no estado de autenticação
 * @param {Function} callback - Função a ser chamada quando o estado mudar
 * @returns {Object} - Subscription object
 */
export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
}

export default supabase;