// Offcanvas UI
// Interface para gerenciar o menu lateral (Offcanvas) com recursos AWS

import { authService } from '../auth/authService.js';
import { AWS_RESOURCES, getAllGeneralResources, getCertificationResources } from '../config/awsResources.js';

/**
 * Classe para gerenciar o Offcanvas
 */
export class OffcanvasUI {
  constructor(offcanvasId) {
    this.offcanvasElement = document.getElementById(offcanvasId);
    this.offcanvas = null;
    this.currentUser = null;
    this.currentCertification = null;
  }

  /**
   * Inicializa o Offcanvas
   */
  initialize() {
    if (!this.offcanvasElement) {
      console.error('Offcanvas element não encontrado:', offcanvasId);
      return;
    }

    // Inicializa o Offcanvas do Bootstrap
    this.offcanvas = new bootstrap.Offcanvas(this.offcanvasElement);

    // Adiciona listener de abertura
    this.offcanvasElement.addEventListener('show.bs.offcanvas', () => {
      this.handleShow();
    });

    // Configura o conteúdo inicial
    this.render();
  }

  /**
   * Trata quando o Offcanvas é aberto
   */
  handleShow() {
    // Atualiza o usuário atual
    this.currentUser = authService.getCurrentUser();
    this.render();
  }

  /**
   * Renderiza o conteúdo do Offcanvas
   */
  render() {
    if (!this.offcanvasElement) return;

    const body = this.offcanvasElement.querySelector('.offcanvas-body');
    if (!body) return;

    body.innerHTML = '';

    // Renderiza perfil do usuário
    this.renderProfile(body);

    // Renderiza navegação principal
    this.renderNavigation(body);

    // Renderiza recursos AWS
    this.renderAWSResources(body);

    // Renderiza links de footer
    this.renderFooter(body);
  }

  /**
   * Renderiza o perfil do usuário
   * @param {HTMLElement} container - Container onde renderizar
   */
  renderProfile(container) {
    const profileSection = document.createElement('div');
    profileSection.className = 'profile-section mb-4';

    if (this.currentUser) {
      const userName = authService.getUserName();
      const userEmail = authService.getUserEmail();
      const userAvatar = authService.getUserAvatar();

      profileSection.innerHTML = `
        <div class="card bg-light">
          <div class="card-body">
            <div class="d-flex align-items-center">
              ${userAvatar ? `
                <img src="${userAvatar}" alt="Avatar" class="rounded-circle me-3" width="48" height="48">
              ` : `
                <div class="rounded-circle bg-primary d-flex align-items-center justify-content-center me-3" width="48" height="48">
                  <i class="bi bi-person-fill text-white fs-4"></i>
                </div>
              `}
              <div class="flex-grow-1">
                <h6 class="mb-0 fw-bold">${userName}</h6>
                <small class="text-muted">${userEmail}</small>
              </div>
            </div>
            <div class="mt-3">
              <a href="#dashboard" class="btn btn-primary btn-sm w-100 dashboard-link">
                <i class="bi bi-speedometer2 me-1"></i>
                Dashboard
              </a>
            </div>
          </div>
        </div>
      `;
    } else {
      profileSection.innerHTML = `
        <div class="card bg-light">
          <div class="card-body text-center">
            <i class="bi bi-person-circle fs-1 text-muted mb-2"></i>
            <h6 class="mb-2">Faça login para salvar seu progresso</h6>
            <button class="btn btn-primary btn-sm w-100 login-btn">
              <i class="bi bi-google me-1"></i>
              Entrar com Google
            </button>
          </div>
        </div>
      `;
    }

    // Adiciona event listeners
    const loginBtn = profileSection.querySelector('.login-btn');
    if (loginBtn) {
      loginBtn.addEventListener('click', () => {
        authService.signInWithGoogle();
      });
    }

    const dashboardLink = profileSection.querySelector('.dashboard-link');
    if (dashboardLink) {
      dashboardLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.close();
        // Em uma implementação completa, navegaria para o dashboard
        console.log('Navegar para dashboard');
      });
    }

    container.appendChild(profileSection);
  }

  /**
   * Renderiza a navegação principal
   * @param {HTMLElement} container - Container onde renderizar
   */
  renderNavigation(container) {
    const navSection = document.createElement('div');
    navSection.className = 'nav-section mb-4';

    navSection.innerHTML = `
      <h6 class="text-muted small text-uppercase mb-2">Navegação</h6>
      <nav class="nav flex-column">
        <a href="#home" class="nav-link active" data-nav="home">
          <i class="bi bi-house me-2"></i>Início
        </a>
        <a href="#quiz" class="nav-link" data-nav="quiz">
          <i class="bi bi-lightbulb me-2"></i>Quiz
        </a>
        <a href="#upload" class="nav-link" data-nav="upload">
          <i class="bi bi-upload me-2"></i>Upload JSON
        </a>
        <a href="#results" class="nav-link" data-nav="results">
          <i class="bi bi-journal-text me-2"></i>Resultados
        </a>
      </nav>
    `;

    // Adiciona event listeners
    const navLinks = navSection.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const nav = link.getAttribute('data-nav');
        this.handleNavigation(nav);
      });
    });

    container.appendChild(navSection);
  }

  /**
   * Renderiza os recursos AWS
   * @param {HTMLElement} container - Container onde renderizar
   */
  renderAWSResources(container) {
    const resourcesSection = document.createElement('div');
    resourcesSection.className = 'resources-section mb-4';

    resourcesSection.innerHTML = `
      <h6 class="text-muted small text-uppercase mb-2">Recursos AWS</h6>
    `;

    const generalResources = getAllGeneralResources();

    generalResources.forEach(category => {
      const categoryDiv = this.renderResourceCategory(category);
      resourcesSection.appendChild(categoryDiv);
    });

    container.appendChild(resourcesSection);
  }

  /**
   * Renderiza uma categoria de recursos
   * @param {Object} category - Categoria de recursos
   * @returns {HTMLElement} - Elemento da categoria
   */
  renderResourceCategory(category) {
    const categoryDiv = document.createElement('div');
    categoryDiv.className = 'resource-category mb-3';

    const header = document.createElement('div');
    header.className = 'd-flex align-items-center mb-2';
    header.innerHTML = `
      <i class="bi ${category.icon} me-2 text-primary"></i>
      <h6 class="mb-0">${category.name}</h6>
    `;

    const list = document.createElement('ul');
    list.className = 'list-unstyled ms-4';

    category.resources.forEach(resource => {
      const item = document.createElement('li');
      item.className = 'mb-1';

      const link = document.createElement('a');
      link.href = resource.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'text-decoration-none small resource-link';
      link.innerHTML = `
        <i class="bi bi-link-45deg me-1 text-muted"></i>
        ${resource.name}
      `;

      // Adiciona tooltip com descrição
      link.title = resource.description;

      item.appendChild(link);
      list.appendChild(item);
    });

    categoryDiv.appendChild(header);
    categoryDiv.appendChild(list);

    return categoryDiv;
  }

  /**
   * Renderiza recursos específicos de uma certificação
   * @param {string} certificationCode - Código da certificação
   */
  renderCertificationResources(certificationCode) {
    this.currentCertification = certificationCode;
    this.render();
  }

  /**
   * Limpa os recursos específicos de certificação
   */
  clearCertificationResources() {
    this.currentCertification = null;
    this.render();
  }

  /**
   * Renderiza o footer do Offcanvas
   * @param {HTMLElement} container - Container onde renderizar
   */
  renderFooter(container) {
    const footerSection = document.createElement('div');
    footerSection.className = 'footer-section mt-auto';

    footerSection.innerHTML = `
      <hr class="my-3">
      <div class="text-center">
        <small class="text-muted">
          <a href="https://aws.amazon.com/certification/" target="_blank" rel="noopener noreferrer" class="text-decoration-none">
            AWS Certification Simulator
          </a>
        </small>
        <div class="mt-2">
          <a href="#about" class="text-decoration-none small text-muted me-2 about-link">Sobre</a>
          <a href="#privacy" class="text-decoration-none small text-muted me-2 privacy-link">Privacidade</a>
          <a href="#terms" class="text-decoration-none small text-muted terms-link">Termos</a>
        </div>
      </div>
    `;

    // Adiciona event listeners
    const aboutLink = footerSection.querySelector('.about-link');
    if (aboutLink) {
      aboutLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.close();
        console.log('Navegar para sobre');
      });
    }

    container.appendChild(footerSection);
  }

  /**
   * Trata navegação
   * @param {string} nav - Item de navegação
   */
  handleNavigation(nav) {
    // Remove classe active de todos os links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
    });

    // Adiciona classe active ao link clicado
    const activeLink = document.querySelector(`[data-nav="${nav}"]`);
    if (activeLink) {
      activeLink.classList.add('active');
    }

    // Fecha o offcanvas
    this.close();

    // Em uma implementação completa, navegaria para a seção
    console.log('Navegar para:', nav);
  }

  /**
   * Abre o Offcanvas
   */
  show() {
    if (this.offcanvas) {
      this.offcanvas.show();
    }
  }

  /**
   * Fecha o Offcanvas
   */
  hide() {
    if (this.offcanvas) {
      this.offcanvas.hide();
    }
  }

  /**
   * Alterna o estado do Offcanvas
   */
  toggle() {
    if (this.offcanvas) {
      this.offcanvas.toggle();
    }
  }

  /**
   * Fecha o Offcanvas (alias para hide)
   */
  close() {
    this.hide();
  }

  /**
   * Atualiza o conteúdo
   */
  update() {
    this.render();
  }

  /**
   * Define a certificação atual
   * @param {string} certificationCode - Código da certificação
   */
  setCurrentCertification(certificationCode) {
    this.currentCertification = certificationCode;
    this.render();
  }
}

export default OffcanvasUI;