// Dashboard UI
// Interface para mostrar dashboard de desempenho do usuário

import { DashboardService } from '../dashboard/dashboardService.js';
import { getCurrentUser } from '../repositories/supabaseClient.js';

/**
 * Classe para gerenciar a UI do dashboard
 */
export class DashboardUI {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.dashboardService = new DashboardService();
    this.currentUser = null;
  }

  /**
   * Inicializa a UI do dashboard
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

    // Inicializa o serviço
    await this.dashboardService.initialize(this.currentUser);

    // Renderiza
    this.render();
  }

  /**
   * Renderiza a UI do dashboard
   */
  render() {
    if (!this.container) return;

    this.container.innerHTML = '';

    if (!this.currentUser) {
      this.renderNoAuth();
      return;
    }

    this.renderDashboard();
  }

  /**
   * Renderiza UI quando usuário não está autenticado
   */
  renderNoAuth() {
    this.container.innerHTML = `
      <div class="alert alert-info">
        <i class="bi bi-info-circle me-2"></i>
        Faça login para ver seu dashboard de desempenho.
      </div>
    `;
  }

  /**
   * Renderiza o dashboard completo
   */
  renderDashboard() {
    // Renderiza estatísticas gerais
    this.renderGeneralStats();

    // Renderiza histórico recente
    this.renderRecentHistory();

    // Renderiza desempenho por certificação
    this.renderPerformanceByCertification();

    // Renderiza recomendações
    this.renderRecommendations();
  }

  /**
   * Renderiza estatísticas gerais
   */
  renderGeneralStats() {
    const stats = this.dashboardService.getGeneralStats();
    const timeStats = this.dashboardService.getTimeStats();

    const section = document.createElement('div');
    section.className = 'dashboard-section mb-4';

    section.innerHTML = `
      <h5 class="mb-3">Resumo Geral</h5>
      <div class="row g-3">
        <div class="col-6 col-md-3">
          <div class="card stat-card">
            <div class="card-body text-center">
              <i class="bi bi-journal-text fs-4 text-primary mb-2"></i>
              <div class="stat-value fw-bold">${stats.totalAttempts}</div>
              <div class="stat-label small text-muted">Simulados</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card stat-card">
            <div class="card-body text-center">
              <i class="bi bi-bar-chart fs-4 text-success mb-2"></i>
              <div class="stat-value fw-bold">${stats.averageScore.toFixed(1)}%</div>
              <div class="stat-label small text-muted">Média</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card stat-card">
            <div class="card-body text-center">
              <i class="bi bi-trophy fs-4 text-warning mb-2"></i>
              <div class="stat-value fw-bold">${stats.bestScore.toFixed(1)}%</div>
              <div class="stat-label small text-muted">Melhor Nota</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card stat-card">
            <div class="card-body text-center">
              <i class="bi bi-check-circle fs-4 text-info mb-2"></i>
              <div class="stat-value fw-bold">${stats.passRate.toFixed(1)}%</div>
              <div class="stat-label small text-muted">Aprovação</div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.container.appendChild(section);
  }

  renderRecentHistory() {
    const results = this.dashboardService.getRecentResults();
    const section = document.createElement('section');
    section.className = 'dashboard-section mb-4';

    const heading = document.createElement('h5');
    heading.className = 'mb-3';
    heading.textContent = 'Simulados recentes';
    section.appendChild(heading);

    if (results.length === 0) {
      const emptyState = document.createElement('div');
      emptyState.className = 'alert alert-info';
      emptyState.textContent = 'Seus simulados concluídos aparecerão aqui.';
      section.appendChild(emptyState);
      this.container.appendChild(section);
      return;
    }

    const list = document.createElement('div');
    list.className = 'list-group';
    results.forEach(result => {
      const item = document.createElement('div');
      item.className = 'list-group-item d-flex flex-column flex-sm-row justify-content-between gap-2';

      const details = document.createElement('div');
      const certification = document.createElement('div');
      certification.className = 'fw-semibold';
      certification.textContent = result.certifications?.name || 'Certificação';
      const metadata = document.createElement('small');
      metadata.className = 'text-muted';
      const submittedAt = result.submitted_at
        ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
          .format(new Date(result.submitted_at))
        : 'Data indisponível';
      metadata.textContent = `${result.certifications?.code || ''} · ${submittedAt}`;
      details.append(certification, metadata);

      const score = document.createElement('div');
      score.className = 'fw-bold align-self-sm-center';
      score.textContent = `${Number(result.score).toFixed(1)}%`;

      item.append(details, score);
      list.appendChild(item);
    });

    section.appendChild(list);
    this.container.appendChild(section);
  }

  /**
   * Renderiza desempenho por certificação
   */
  renderPerformanceByCertification() {
    const performance = this.dashboardService.getPerformanceByCertification();

    if (performance.length === 0) {
      this.renderNoPerformance();
      return;
    }

    const section = document.createElement('div');
    section.className = 'dashboard-section mb-4';

    section.innerHTML = `
      <h5 class="mb-3">Desempenho por Certificação</h5>
      <div class="row g-3">
    `;

    performance.forEach(cert => {
      const col = document.createElement('div');
      col.className = 'col-12 col-md-6 col-lg-4';

      const progressColor = cert.isPassing ? 'bg-success' : 'bg-primary';
      const progressPercentage = Math.min(cert.progress.percentage, 100);

      col.innerHTML = `
        <div class="card certification-performance-card">
          <div class="card-body">
            <h6 class="card-title mb-1">${cert.certification.name}</h6>
            <small class="text-muted mb-2 d-block">${cert.certification.code}</small>
            <div class="mb-2">
              <div class="d-flex justify-content-between mb-1">
                <small class="text-muted">Progresso</small>
                <small class="fw-bold">${cert.bestScore.toFixed(1)}%</small>
              </div>
              <div class="progress" style="height: 8px;">
                <div class="progress-bar ${progressColor}" style="width: ${progressPercentage}%"></div>
              </div>
            </div>
            <div class="row g-2">
              <div class="col-6">
                <small class="text-muted">Simulados</small>
                <div class="fw-bold">${cert.totalAttempts}</div>
              </div>
              <div class="col-6">
                <small class="text-muted">Média</small>
                <div class="fw-bold">${cert.averageScore.toFixed(1)}%</div>
              </div>
            </div>
          </div>
        </div>
      `;

      section.appendChild(col);
    });

    section.innerHTML += '</div>';

    this.container.appendChild(section);
  }

  /**
   * Renderiza quando não há desempenho
   */
  renderNoPerformance() {
    const section = document.createElement('div');
    section.className = 'dashboard-section mb-4';

    section.innerHTML = `
      <h5 class="mb-3">Desempenho por Certificação</h5>
      <div class="alert alert-info">
        <i class="bi bi-info-circle me-2"></i>
        Você ainda não completou nenhum simulado.
        <a href="#" class="alert-link start-exam-link">Começar um simulado</a>
      </div>
    `;

    this.container.appendChild(section);
  }

  /**
   * Renderiza recomendações
   */
  renderRecommendations() {
    const recommendations = this.dashboardService.getStudyRecommendations();

    if (recommendations.length === 0) {
      return;
    }

    const section = document.createElement('div');
    section.className = 'dashboard-section mb-4';

    section.innerHTML = `
      <h5 class="mb-3">Recomendações de Estudo</h5>
      <div class="recommendations-list">
    `;

    recommendations.forEach(rec => {
      const alertClass = rec.type === 'success' ? 'alert-success' :
                        rec.type === 'warning' ? 'alert-warning' :
                        rec.type === 'danger' ? 'alert-danger' : 'alert-info';

      const icon = rec.type === 'success' ? 'bi-check-circle' :
                   rec.type === 'warning' ? 'bi-exclamation-triangle' :
                   rec.type === 'danger' ? 'bi-x-circle' : 'bi-info-circle';

      const item = document.createElement('div');
      item.className = `alert ${alertClass} mb-2`;
      item.innerHTML = `
        <i class="bi ${icon} me-2"></i>
        ${rec.message}
      `;

      section.appendChild(item);
    });

    section.innerHTML += '</div>';

    this.container.appendChild(section);
  }

  /**
   * Renderiza certificações em progresso
   */
  renderInProgressCertifications() {
    const inProgress = this.dashboardService.getCertificationsInProgress();

    if (inProgress.length === 0) {
      return;
    }

    const section = document.createElement('div');
    section.className = 'dashboard-section mb-4';

    section.innerHTML = `
      <h5 class="mb-3">Em Progresso</h5>
      <div class="row g-3">
    `;

    inProgress.forEach(cert => {
      const col = document.createElement('div');
      col.className = 'col-12 col-md-6';

      col.innerHTML = `
        <div class="card certification-card">
          <div class="card-body">
            <h6 class="card-title mb-1">${cert.certification.name}</h6>
            <small class="text-muted mb-2 d-block">${cert.certification.code}</small>
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <small class="text-muted">Melhor nota</small>
                <div class="fw-bold">${cert.bestScore.toFixed(1)}%</div>
              </div>
              <button class="btn btn-primary btn-sm continue-btn" data-cert-id="${cert.certification.id}">
                Continuar
              </button>
            </div>
          </div>
        </div>
      `;

      section.appendChild(col);
    });

    section.innerHTML += '</div>';

    this.container.appendChild(section);
  }

  /**
   * Renderiza certificações concluídas
   */
  renderCompletedCertifications() {
    const completed = this.dashboardService.getCompletedCertifications();

    if (completed.length === 0) {
      return;
    }

    const section = document.createElement('div');
    section.className = 'dashboard-section mb-4';

    section.innerHTML = `
      <h5 class="mb-3">Certificações Concluídas</h5>
      <div class="row g-3">
    `;

    completed.forEach(cert => {
      const col = document.createElement('div');
      col.className = 'col-12 col-md-6';

      col.innerHTML = `
        <div class="card certification-card border-success">
          <div class="card-body">
            <div class="d-flex align-items-center mb-2">
              <i class="bi bi-check-circle-fill text-success me-2"></i>
              <h6 class="card-title mb-0">${cert.certification.name}</h6>
            </div>
            <small class="text-muted mb-2 d-block">${cert.certification.code}</small>
            <div class="d-flex justify-content-between">
              <div>
                <small class="text-muted">Melhor nota</small>
                <div class="fw-bold text-success">${cert.bestScore.toFixed(1)}%</div>
              </div>
              <div>
                <small class="text-muted">Simulados</small>
                <div class="fw-bold">${cert.totalAttempts}</div>
              </div>
            </div>
          </div>
        </div>
      `;

      section.appendChild(col);
    });

    section.innerHTML += '</div>';

    this.container.appendChild(section);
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
   * Recarrega o dashboard
   */
  async reload() {
    await this.dashboardService.reload();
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

export default DashboardUI;