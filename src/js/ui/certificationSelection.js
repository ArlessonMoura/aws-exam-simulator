// Certification Selection UI
// Interface para seleção de certificações AWS

import { getAllCertificationsWithDomains } from '../repositories/certificationRepository.js';

/**
 * Classe para gerenciar a seleção de certificações
 */
export class CertificationSelection {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.certifications = [];
    this.selectedCertification = null;
    this.onCertificationSelected = null;
  }

  /**
   * Inicializa a seleção de certificações
   */
  async initialize() {
    if (!this.container) {
      console.error('Container não encontrado:', this.containerId);
      return;
    }

    await this.loadCertifications();
    this.render();
  }

  /**
   * Carrega as certificações do Supabase
   */
  async loadCertifications() {
    try {
      this.certifications = await getAllCertificationsWithDomains();
      console.log('Certificações carregadas:', this.certifications.length);
    } catch (error) {
      console.error('Erro ao carregar certificações:', error);
      this.showError('Erro ao carregar certificações. Tente novamente mais tarde.');
    }
  }

  /**
   * Renderiza as certificações na interface
   */
  render() {
    if (!this.container) return;

    this.container.innerHTML = '';

    if (this.certifications.length === 0) {
      this.container.innerHTML = `
        <div class="alert alert-info">
          <i class="bi bi-info-circle me-2"></i>
          Nenhuma certificação disponível no momento.
        </div>
      `;
      return;
    }

    const container = document.createElement('div');
    container.className = 'certification-grid';

    this.certifications.forEach(cert => {
      const card = this.createCertificationCard(cert);
      container.appendChild(card);
    });

    this.container.appendChild(container);
  }

  /**
   * Cria um card de certificação
   * @param {Object} cert - Dados da certificação
   * @returns {HTMLElement} - Elemento do card
   */
  createCertificationCard(cert) {
    const card = document.createElement('div');
    card.className = 'card certification-card mb-3';
    card.setAttribute('data-cert-id', cert.id);

    const timeMinutes = Math.round(cert.time_limit_seconds / 60);
    const domainCount = cert.domains?.length || 0;

    card.innerHTML = `
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <h5 class="card-title mb-1">${cert.name}</h5>
            <h6 class="card-subtitle mb-2 text-muted">${cert.code}</h6>
          </div>
          <span class="badge bg-primary">${cert.total_questions} questões</span>
        </div>
        <p class="card-text small mb-2">${cert.description || ''}</p>
        <div class="row g-2 mb-3">
          <div class="col-6">
            <div class="p-2 rounded bg-light">
              <small class="text-muted d-block">Tempo</small>
              <strong>${timeMinutes} min</strong>
            </div>
          </div>
          <div class="col-6">
            <div class="p-2 rounded bg-light">
              <small class="text-muted d-block">Domínios</small>
              <strong>${domainCount}</strong>
            </div>
          </div>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-primary btn-sm select-cert-btn" data-mode="training">
            <i class="bi bi-lightbulb me-1"></i>Treino
          </button>
          <button class="btn btn-outline-primary btn-sm select-cert-btn" data-mode="exam">
            <i class="bi bi-clock me-1"></i>Simulado
          </button>
        </div>
      </div>
    `;

    // Adiciona event listeners
    const buttons = card.querySelectorAll('.select-cert-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const mode = e.currentTarget.getAttribute('data-mode');
        this.selectCertification(cert, mode);
      });
    });

    return card;
  }

  /**
   * Seleciona uma certificação
   * @param {Object} cert - Certificação selecionada
   * @param {string} mode - Modo (training ou exam)
   */
  selectCertification(cert, mode) {
    this.selectedCertification = {
      ...cert,
      mode
    };

    // Remove seleção anterior
    document.querySelectorAll('.certification-card').forEach(card => {
      card.classList.remove('border-primary', 'border-3');
    });

    // Adiciona seleção atual
    const selectedCard = document.querySelector(`[data-cert-id="${cert.id}"]`);
    if (selectedCard) {
      selectedCard.classList.add('border-primary', 'border-3');
    }

    // Chama callback
    if (this.onCertificationSelected) {
      this.onCertificationSelected(this.selectedCertification);
    }
  }

  /**
   * Define o callback quando uma certificação é selecionada
   * @param {Function} callback - Função de callback
   */
  onSelection(callback) {
    this.onCertificationSelected = callback;
  }

  /**
   * Obtém a certificação selecionada
   * @returns {Object|null} - Certificação selecionada ou null
   */
  getSelectedCertification() {
    return this.selectedCertification;
  }

  /**
   * Mostra uma mensagem de erro
   * @param {string} message - Mensagem de erro
   */
  showError(message) {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="alert alert-danger">
        <i class="bi bi-exclamation-triangle me-2"></i>
        ${message}
      </div>
    `;
  }

  /**
   * Limpa a seleção
   */
  clearSelection() {
    this.selectedCertification = null;
    document.querySelectorAll('.certification-card').forEach(card => {
      card.classList.remove('border-primary', 'border-3');
    });
  }

  /**
   * Recarrega as certificações
   */
  async reload() {
    await this.loadCertifications();
    this.render();
  }
}

export default CertificationSelection;