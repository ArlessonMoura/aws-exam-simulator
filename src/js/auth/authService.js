// Authentication Service
// Serviço de autenticação com Google OAuth via Supabase

import { supabase, getCurrentUser, isAuthenticated, onAuthStateChange, logout } from '../repositories/supabaseClient.js';

/**
 * Classe para gerenciar autenticação
 */
export class AuthService {
  constructor() {
    this.currentUser = null;
    this.authListeners = [];
    this.initialized = false;
  }

  /**
   * Inicializa o serviço de autenticação
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    // Obtém usuário atual
    this.currentUser = await getCurrentUser();

    // Configura listener de mudanças de estado
    onAuthStateChange((event, session) => {
      this.handleAuthStateChange(event, session);
    });

    this.initialized = true;
    console.log('AuthService inicializado');
  }

  /**
   * Trata mudanças no estado de autenticação
   * @param {string} event - Evento de autenticação
   * @param {Object} session - Sessão do usuário
   */
  handleAuthStateChange(event, session) {
    console.log('Auth state change:', event);

    switch (event) {
      case 'SIGNED_IN':
        this.currentUser = session?.user || null;
        this.notifyListeners('signed_in', this.currentUser);
        break;
      case 'SIGNED_OUT':
        this.currentUser = null;
        this.notifyListeners('signed_out', null);
        break;
      case 'TOKEN_REFRESHED':
        this.currentUser = session?.user || null;
        this.notifyListeners('token_refreshed', this.currentUser);
        break;
      case 'USER_UPDATED':
        this.currentUser = session?.user || null;
        this.notifyListeners('user_updated', this.currentUser);
        break;
    }
  }

  /**
   * Faz login com Google OAuth
   * @returns {Promise<Object>} - Resultado do login
   */
  async signInWithGoogle() {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent'
          }
        }
      });

      if (error) {
        console.error('Erro ao fazer login com Google:', error);
        return {
          success: false,
          error: error.message
        };
      }

      return {
        success: true,
        data
      };
    } catch (err) {
      console.error('Erro ao fazer login com Google:', err);
      return {
        success: false,
        error: err.message
      };
    }
  }

  /**
   * Faz login com email e senha
   * @param {string} email - Email do usuário
   * @param {string} password - Senha do usuário
   * @returns {Promise<Object>} - Resultado do login
   */
  async signInWithEmail(email, password) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.error('Erro ao fazer login com email:', error);
        return {
          success: false,
          error: error.message
        };
      }

      this.currentUser = data.user;
      return {
        success: true,
        user: data.user
      };
    } catch (err) {
      console.error('Erro ao fazer login com email:', err);
      return {
        success: false,
        error: err.message
      };
    }
  }

  /**
   * Faz signup com email e senha
   * @param {string} email - Email do usuário
   * @param {string} password - Senha do usuário
   * @returns {Promise<Object>} - Resultado do signup
   */
  async signUpWithEmail(email, password) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin
        }
      });

      if (error) {
        console.error('Erro ao fazer signup:', error);
        return {
          success: false,
          error: error.message
        };
      }

      this.currentUser = data.user;
      return {
        success: true,
        user: data.user,
        needsEmailVerification: !data.session
      };
    } catch (err) {
      console.error('Erro ao fazer signup:', err);
      return {
        success: false,
        error: err.message
      };
    }
  }

  /**
   * Faz logout do usuário
   * @returns {Promise<Object>} - Resultado do logout
   */
  async signOut() {
    try {
      const result = await logout();

      if (result.success) {
        this.currentUser = null;
      }

      return result;
    } catch (err) {
      console.error('Erro ao fazer logout:', err);
      return {
        success: false,
        error: err.message
      };
    }
  }

  /**
   * Obtém o usuário atual
   * @returns {Object|null} - Usuário atual ou null
   */
  getCurrentUser() {
    return this.currentUser;
  }

  /**
   * Verifica se há um usuário autenticado
   * @returns {boolean} - true se autenticado, false caso contrário
   */
  isAuthenticated() {
    return this.currentUser !== null;
  }

  /**
   * Obtém o email do usuário atual
   * @returns {string|null} - Email ou null
   */
  getUserEmail() {
    return this.currentUser?.email || null;
  }

  /**
   * Obtém o nome do usuário atual
   * @returns {string|null} - Nome ou null
   */
  getUserName() {
    const metadata = this.currentUser?.user_metadata || {};
    return metadata.full_name || metadata.name || this.currentUser?.email || null;
  }

  /**
   * Obtém o avatar do usuário atual
   * @returns {string|null} - URL do avatar ou null
   */
  getUserAvatar() {
    const metadata = this.currentUser?.user_metadata || {};
    const identityData = this.currentUser?.identities
      ?.map(identity => identity.identity_data)
      .find(data => data?.avatar_url || data?.picture);
    const avatar = metadata.avatar_url || metadata.picture || identityData?.avatar_url || identityData?.picture;

    if (typeof avatar !== 'string') {
      return null;
    }

    try {
      return new URL(avatar).protocol === 'https:' ? avatar : null;
    } catch {
      return null;
    }
  }

  /**
   * Atualiza metadados do usuário
   * @param {Object} metadata - Metadados para atualizar
   * @returns {Promise<Object>} - Resultado da atualização
   */
  async updateUserMetadata(metadata) {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: metadata
      });

      if (error) {
        console.error('Erro ao atualizar metadados:', error);
        return {
          success: false,
          error: error.message
        };
      }

      this.currentUser = data.user;
      return {
        success: true,
        user: data.user
      };
    } catch (err) {
      console.error('Erro ao atualizar metadados:', err);
      return {
        success: false,
        error: err.message
      };
    }
  }

  /**
   * Adiciona um listener de autenticação
   * @param {Function} listener - Função de listener
   */
  addAuthListener(listener) {
    this.authListeners.push(listener);
  }

  /**
   * Remove um listener de autenticação
   * @param {Function} listener - Função de listener
   */
  removeAuthListener(listener) {
    const index = this.authListeners.indexOf(listener);
    if (index > -1) {
      this.authListeners.splice(index, 1);
    }
  }

  /**
   * Notifica todos os listeners
   * @param {string} event - Evento de autenticação
   * @param {Object} user - Usuário atual
   */
  notifyListeners(event, user) {
    this.authListeners.forEach(listener => {
      try {
        listener(event, user);
      } catch (err) {
        console.error('Erro no listener de autenticação:', err);
      }
    });
  }

  /**
   * Verifica se o fluxo OAuth está em andamento
   * @returns {boolean} - true se em andamento, false caso contrário
   */
  isOAuthFlowInProgress() {
    // Verifica se há parâmetros de OAuth na URL
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.has('code') || urlParams.has('access_token');
  }

  /**
   * Processa o callback OAuth se presente na URL
   * @returns {Promise<Object>} - Resultado do processamento
   */
  async processOAuthCallback() {
    if (!this.isOAuthFlowInProgress()) {
      return {
        success: false,
        needsCallback: false
      };
    }

    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error('Erro ao processar callback OAuth:', error);
        return {
          success: false,
          error: error.message
        };
      }

      if (data.session) {
        this.currentUser = data.session.user;
        return {
          success: true,
          user: data.session.user
        };
      }

      return {
        success: false,
        needsCallback: true
      };
    } catch (err) {
      console.error('Erro ao processar callback OAuth:', err);
      return {
        success: false,
        error: err.message
      };
    }
  }

  /**
   * Redireciona para o login Google
   */
  redirectToGoogleLogin() {
    this.signInWithGoogle();
  }

  /**
   * Reenvia email de verificação
   * @returns {Promise<Object>} - Resultado do reenvio
   */
  async resendVerificationEmail() {
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: this.currentUser?.email
      });

      if (error) {
        console.error('Erro ao reenviar email de verificação:', error);
        return {
          success: false,
          error: error.message
        };
      }

      return {
        success: true,
        message: 'Email de verificação reenviado'
      };
    } catch (err) {
      console.error('Erro ao reenviar email de verificação:', err);
      return {
        success: false,
        error: err.message
      };
    }
  }

  /**
   * Redefine senha do usuário
   * @param {string} email - Email do usuário
   * @returns {Promise<Object>} - Resultado da redefinição
   */
  async resetPassword(email) {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      });

      if (error) {
        console.error('Erro ao redefinir senha:', error);
        return {
          success: false,
          error: error.message
        };
      }

      return {
        success: true,
        message: 'Email de redefinição de senha enviado'
      };
    } catch (err) {
      console.error('Erro ao redefinir senha:', err);
      return {
        success: false,
        error: err.message
      };
    }
  }

  /**
   * Atualiza senha do usuário
   * @param {string} newPassword - Nova senha
   * @returns {Promise<Object>} - Resultado da atualização
   */
  async updatePassword(newPassword) {
    try {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        console.error('Erro ao atualizar senha:', error);
        return {
          success: false,
          error: error.message
        };
      }

      return {
        success: true,
        user: data.user
      };
    } catch (err) {
      console.error('Erro ao atualizar senha:', err);
      return {
        success: false,
        error: err.message
      };
    }
  }
}

// Instância singleton do AuthService
export const authService = new AuthService();

export default authService;