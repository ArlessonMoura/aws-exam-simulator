// Authentication UI
// Interface para autenticação de usuários

import { authService } from '../auth/authService.js';

/**
 * Classe para gerenciar a UI de autenticação
 */
export class AuthUI {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.authListeners = [];
    this.currentUser = null;
  }

  /**
   * Inicializa a UI de autenticação
   */
  async initialize() {
    if (!this.container) {
      console.error('Container não encontrado:', this.containerId);
      return;
    }

    // Inicializa o serviço de autenticação
    await authService.initialize();

    // Configura listener de autenticação
    authService.addAuthListener((event, user) => {
      this.handleAuthStateChange(event, user);
    });

    // Obtém usuário atual
    this.currentUser = authService.getCurrentUser();

    // Processa callback OAuth se presente
    await this.processOAuthCallback();

    // Renderiza a UI
    this.render();
  }

  /**
   * Processa callback OAuth se presente na URL
   */
  async processOAuthCallback() {
    const result = await authService.processOAuthCallback();
    if (result.success) {
      // Remove parâmetros da URL
      const url = new URL(window.location);
      url.searchParams.delete('code');
      url.searchParams.delete('access_token');
      window.history.replaceState({}, '', url);
    }
  }

  /**
   * Trata mudanças no estado de autenticação
   * @param {string} event - Evento de autenticação
   * @param {Object} user - Usuário atual
   */
  handleAuthStateChange(event, user) {
    this.currentUser = user;
    this.render();

    // Notifica listeners
    this.authListeners.forEach(listener => {
      try {
        listener(event, user);
      } catch (err) {
        console.error('Erro no listener de UI:', err);
      }
    });
  }

  /**
   * Renderiza a UI de autenticação
   */
  render() {
    if (!this.container) return;

    this.container.innerHTML = '';

    if (this.currentUser) {
      this.renderLoggedIn();
    } else {
      this.renderLoggedOut();
    }
  }

  /**
   * Renderiza a UI quando usuário está logado
   */
  renderLoggedIn() {
    const userName = authService.getUserName();
    const userEmail = authService.getUserEmail();
    const userAvatar = authService.getUserAvatar();

    const loggedInContainer = document.createElement('div');
    loggedInContainer.className = 'auth-logged-in';

    loggedInContainer.innerHTML = `
      <div class="d-flex align-items-center gap-2">
        ${userAvatar ? `
          <img src="${userAvatar}" alt="Avatar" class="rounded-circle" width="32" height="32">
        ` : `
          <div class="rounded-circle bg-primary d-flex align-items-center justify-content-center" width="32" height="32">
            <i class="bi bi-person-fill text-white"></i>
          </div>
        `}
        <div class="d-none d-md-block">
          <div class="fw-bold small">${userName}</div>
          <div class="text-muted small">${userEmail}</div>
        </div>
        <button class="btn btn-outline-danger btn-sm ms-2 logout-btn">
          <i class="bi bi-box-arrow-right"></i>
          <span class="d-none d-md-inline ms-1">Sair</span>
        </button>
      </div>
    `;

    // Adiciona event listener
    const logoutBtn = loggedInContainer.querySelector('.logout-btn');
    logoutBtn.addEventListener('click', () => this.handleLogout());

    this.container.appendChild(loggedInContainer);
  }

  /**
   * Renderiza a UI quando usuário está deslogado
   */
  renderLoggedOut() {
    const loggedOutContainer = document.createElement('div');
    loggedOutContainer.className = 'auth-logged-out';

    loggedOutContainer.innerHTML = `
      <button class="btn btn-primary btn-sm google-login-btn">
        <i class="bi bi-google me-1"></i>
        Entrar com Google
      </button>
    `;

    // Adiciona event listener
    const loginBtn = loggedOutContainer.querySelector('.google-login-btn');
    loginBtn.addEventListener('click', () => this.handleGoogleLogin());

    this.container.appendChild(loggedOutContainer);
  }

  /**
   * Trata login com Google
   */
  async handleGoogleLogin() {
    const result = await authService.signInWithGoogle();

    if (!result.success) {
      this.showError('Erro ao fazer login com Google. Tente novamente.');
    }
  }

  /**
   * Trata logout
   */
  async handleLogout() {
    const result = await authService.signOut();

    if (!result.success) {
      this.showError('Erro ao fazer logout. Tente novamente.');
    }
  }

  /**
   * Mostra uma mensagem de erro
   * @param {string} message - Mensagem de erro
   */
  showError(message) {
    if (!this.container) return;

    const alert = document.createElement('div');
    alert.className = 'alert alert-danger alert-dismissible fade show';
    alert.innerHTML = `
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    this.container.appendChild(alert);

    // Remove automaticamente após 5 segundos
    setTimeout(() => {
      alert.remove();
    }, 5000);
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
   * Verifica se há um usuário autenticado
   * @returns {boolean} - true se autenticado, false caso contrário
   */
  isAuthenticated() {
    return authService.isAuthenticated();
  }

  /**
   * Obtém o usuário atual
   * @returns {Object|null} - Usuário atual ou null
   */
  getCurrentUser() {
    return authService.getCurrentUser();
  }

  /**
   * Força o redirecionamento para login Google
   */
  forceLogin() {
    authService.redirectToGoogleLogin();
  }

  /**
   * Mostra um modal de login
   */
  showLoginModal() {
    // Cria modal
    const modalId = 'loginModal';
    const existingModal = document.getElementById(modalId);
    if (existingModal) {
      existingModal.remove();
    }

    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = modalId;
    modal.setAttribute('tabindex', '-1');
    modal.setAttribute('aria-hidden', 'true');

    modal.innerHTML = `
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Entrar</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="text-center mb-4">
              <p class="mb-3">Entre para salvar seu progresso e acessar todas as funcionalidades</p>
              <button class="btn btn-primary w-100 google-login-btn">
                <i class="bi bi-google me-2"></i>
                Entrar com Google
              </button>
            </div>
            <div class="text-center">
              <small class="text-muted">
                Ao entrar, você concorda com nossos termos de uso e política de privacidade
              </small>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    // Adiciona event listener
    const loginBtn = modal.querySelector('.google-login-btn');
    loginBtn.addEventListener('click', () => {
      this.handleGoogleLogin();
      // Fecha modal
      const bootstrapModal = bootstrap.Modal.getInstance(modal);
      if (bootstrapModal) {
        bootstrapModal.hide();
      }
    });

    // Mostra modal
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();

    // Remove modal ao fechar
    modal.addEventListener('hidden.bs.modal', () => {
      modal.remove();
    });
  }

  /**
   * Mostra um alerta informando que login é necessário
   * @param {string} message - Mensagem do alerta
   */
  showLoginRequiredAlert(message = 'Você precisa estar logado para acessar esta funcionalidade.') {
    const alert = document.createElement('div');
    alert.className = 'alert alert-warning alert-dismissible fade show position-fixed';
    alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; max-width: 400px;';
    alert.innerHTML = `
      <i class="bi bi-exclamation-triangle me-2"></i>
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(alert);

    // Remove automaticamente após 5 segundos
    setTimeout(() => {
      alert.remove();
    }, 5000);
  }

  /**
   * Limpa a UI
   */
  clear() {
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}

export default AuthUI;