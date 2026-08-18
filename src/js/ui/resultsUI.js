// Results UI
// Interface para mostrar histórico de resultados de exames

import { getRecentResults, getUserExamStats, getResultsByCertification } from '../repositories/resultRepository.js';
import { getCurrentUser } from '../repositories/supabaseClient.js';

/**
 * Classe para gerenciar a UI de resultados
 */
export class ResultsUI {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentUser = null;
    this.results = [];
    this.stats = null;
  }

  /**
   * Inicializa a UI de resultados
   */
  async initialize() {
    if (!this.container) {
      console.error('Container não encontrado:', this.containerId);
      return;
    }

    // Obtém usuário atual
    this.currentUser = await getCurrentUser();

    if (!this.currentUser) {
      this.renderNoAuth();
      return;
    }

    // Carrega resultados
    await this.loadResults();
    this.render();
  }

  /**
   * Carrega os resultados do usuário
   */
  async loadResults() {
    try {
      this.results = await getRecentResults(this.currentUser.id, 20);
      this.stats = await getUserExamStats(this.currentUser.id);
      console.log('Resultados carregados:', this.results.length);
    } catch (error) {
      console.error('Erro ao carregar resultados:', error);
      this.showError('Erro ao carregar resultados. Tente novamente mais tarde.');
    }
  }

  /**
   * Renderiza a UI de resultados
   */
  render() {
    if (!this.container) return;

    this.container.innerHTML = '';

    if (!this.currentUser) {
      this.renderNoAuth();
      return;
    }

    if (this.results.length === 0) {
      this.renderNoResults();
      return;
    }

    this.renderResults();
  }

  /**
   * Renderiza UI quando usuário não está autenticado
   */
  renderNoAuth() {
    this.container.innerHTML = `
      <div class="alert alert-info">
        <i class="bi bi-info-circle me-2"></i>
        Faça login para ver seu histórico de resultados.
      </div>
    `;
  }

  /**
   * Renderiza UI quando não há resultados
   */
  renderNoResults() {
    this.container.innerHTML = `
      <div class="alert alert-info">
        <i class="bi bi-info-circle me-2"></i>
        Você ainda não completou nenhum simulado.
        <a href="#" class="alert-link start-exam-link">Começar um simulado</a>
      </div>
    `;

    // Adiciona event listener
    const link = this.container.querySelector('.start-exam-link');
    link.addEventListener('click', (e) => {
      e.preventDefault();
      // Em uma implementação completa, isso navegaria para a seleção de certificação
      console.log('Navegar para seleção de certificação');
    });
  }

  /**
   * Renderiza os resultados
   */
  renderResults() {
    // Renderiza estatísticas
    this.renderStats();

    // Renderiza lista de resultados
    const resultsContainer = document.createElement('div');
    resultsContainer.className = 'results-list mt-4';

    const header = document.createElement('h5');
    header.className = 'mb-3';
    header.textContent = 'Histórico de Simulados';
    resultsContainer.appendChild(header);

    this.results.forEach(result => {
      const card = this.createResultCard(result);
      resultsContainer.appendChild(card);
    });

    this.container.appendChild(resultsContainer);
  }

  /**
   * Renderiza estatísticas
   */
  renderStats() {
    if (!this.stats) return;

    const statsContainer = document.createElement('div');
    statsContainer.className = 'stats-grid row g-3 mb-4';

    const stats = [
      { label: 'Total de Simulados', value: this.stats.totalAttempts, icon: 'bi-journal-text' },
      { label: 'Média', value: `${this.stats.averageScore.toFixed(1)}%`, icon: 'bi-bar-chart' },
      { label: 'Melhor Nota', value: `${this.stats.bestScore.toFixed(1)}%`, icon: 'bi-trophy' },
      { label: 'Taxa de Aprovação', value: `${this.stats.passRate.toFixed(1)}%`, icon: 'bi-check-circle' }
    ];

    stats.forEach(stat => {
      const col = document.createElement('div');
      col.className = 'col-6 col-md-3';

      col.innerHTML = `
        <div class="card stat-card">
          <div class="card-body text-center">
            <i class="bi ${stat.icon} fs-4 text-primary mb-2"></i>
            <div class="stat-value fw-bold">${stat.value}</div>
            <div class="stat-label small text-muted">${stat.label}</div>
          </div>
        </div>
      `;

      statsContainer.appendChild(col);
    });

    this.container.appendChild(statsContainer);
  }

  /**
   * Cria um card de resultado
   * @param {Object} result - Dados do resultado
   * @returns {HTMLElement} - Elemento do card
   */
  createResultCard(result) {
    const card = document.createElement('div');
    card.className = 'card result-card mb-3';

    const certification = result.certifications || {};
    const date = new Date(result.submitted_at).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const timeMinutes = Math.round(result.time_elapsed_seconds / 60);
    const scoreClass = result.score >= 70 ? 'text-success' : result.score >= 50 ? 'text-warning' : 'text-danger';

    card.innerHTML = `
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <h6 class="card-title mb-1">${certification.name || 'Certificação'}</h6>
            <small class="text-muted">${certification.code || ''}</small>
          </div>
          <span class="badge ${result.score >= 70 ? 'bg-success' : 'bg-danger'}">
            ${result.score.toFixed(1)}%
          </span>
        </div>
        <div class="row g-2 mt-2">
          <div class="col-6">
            <small class="text-muted">Acertos</small>
            <div class="fw-bold">${result.correct_answers}/${result.total_questions}</div>
          </div>
          <div class="col-6">
            <small class="text-muted">Tempo</small>
            <div class="fw-bold">${timeMinutes} min</div>
          </div>
        </div>
        <div class="text-muted small mt-2">
          <i class="bi bi-calendar me-1"></i>${date}
        </div>
      </div>
    `;

    return card;
  }

  /**
   * Renderiza resultados agrupados por certificação
   */
  async renderByCertification() {
    if (!this.currentUser) {
      this.renderNoAuth();
      return;
    }

    try {
      const groupedResults = await getResultsByCertification(this.currentUser.id);

      if (groupedResults.length === 0) {
        this.renderNoResults();
        return;
      }

      this.container.innerHTML = '';

      groupedResults.forEach(group => {
        const card = this.createCertificationGroupCard(group);
        this.container.appendChild(card);
      });
    } catch (error) {
      console.error('Erro ao carregar resultados por certificação:', error);
      this.showError('Erro ao carregar resultados. Tente novamente mais tarde.');
    }
  }

  /**
   * Cria um card agrupado por certificação
   * @param {Object} group - Dados do grupo
   * @returns {HTMLElement} - Elemento do card
   */
  createCertificationGroupCard(group) {
    const card = document.createElement('div');
    card.className = 'card certification-group-card mb-3';

    const certification = group.certification || {};
    const scoreClass = group.bestScore >= 70 ? 'text-success' : group.bestScore >= 50 ? 'text-warning' : 'text-danger';

    card.innerHTML = `
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <h6 class="card-title mb-1">${certification.name || 'Certificação'}</h6>
            <small class="text-muted">${certification.code || ''}</small>
          </div>
          <span class="badge ${group.bestScore >= 70 ? 'bg-success' : 'bg-danger'}">
            Melhor: ${group.bestScore.toFixed(1)}%
          </span>
        </div>
        <div class="row g-2 mt-2">
          <div class="col-6">
            <small class="text-muted">Simulados</small>
            <div class="fw-bold">${group.totalAttempts}</div>
          </div>
          <div class="col-6">
            <small class="text-muted">Média</small>
            <div class="fw-bold">${group.averageScore.toFixed(1)}%</div>
          </div>
        </div>
      </div>
    `;

    return card;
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
   * Recarrega os resultados
   */
  async reload() {
    await this.loadResults();
    this.render();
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

export default ResultsUI;