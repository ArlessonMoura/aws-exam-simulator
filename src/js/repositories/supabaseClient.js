// Supabase Client Configuration
// Cliente Supabase configurado para o projeto

import { createClient } from '@supabase/supabase-js';

// Configuração do cliente Supabase
const env = import.meta.env || {};
const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY;

const hasValidUrl = (() => {
  if (!supabaseUrl) return false;

  try {
    const url = new URL(supabaseUrl);
    const isLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    return url.protocol === 'https:' || (url.protocol === 'http:' && isLocalhost);
  } catch {
    return false;
  }
})();

export const supabase = hasValidUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})
  : null;

/**
 * Verifica se o cliente Supabase está configurado corretamente
 * @returns {boolean} - true se configurado, false caso contrário
 */
export function isSupabaseConfigured() {
  return supabase !== null;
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
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: 'Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.'
    };
  }

  try {
    const { data, error } = await supabase
      .from('certifications')
      .select('id')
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
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
      if (error.name === 'AuthSessionMissingError') {
        return null;
      }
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
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: 'Supabase não está configurado.'
    };
  }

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
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase não está configurado.');
  }

  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
}

export default supabase;