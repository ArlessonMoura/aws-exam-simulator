import { deleteAdminUserProfile, getAdminUserProfiles } from '../admin/adminUsersService.js';

const ADMIN_EMAIL = 'arlessonmss@gmail.com';
const numberFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short'
});

function formatNumber(value) {
  return value == null ? '—' : numberFormat.format(Number(value));
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : dateFormat.format(date);
}

function formatDuration(seconds) {
  if (seconds == null) return '—';
  const minutes = Math.round(Number(seconds) / 60);
  return `${minutes} min`;
}

function createMetric(label, value, icon) {
  const column = document.createElement('div');
  column.className = 'col-12 col-sm-6 col-xl-3';
  const card = document.createElement('article');
  card.className = 'admin-metric-card h-100';

  const iconElement = document.createElement('span');
  iconElement.className = 'admin-metric-icon';
  iconElement.innerHTML = `<i class="bi ${icon}" aria-hidden="true"></i>`;

  const copy = document.createElement('div');
  const valueElement = document.createElement('strong');
  valueElement.textContent = value;
  const labelElement = document.createElement('span');
  labelElement.textContent = label;
  copy.append(valueElement, labelElement);
  card.append(iconElement, copy);
  column.appendChild(card);
  return column;
}

export class AdminUsersUI {
  constructor() {
    this.status = document.getElementById('admin-users-status');
    this.summaryContainer = document.getElementById('admin-users-summary');
    this.tableContainer = document.getElementById('admin-users-table');
    this.pageLabel = document.getElementById('admin-users-page-label');
    this.previousButton = document.getElementById('admin-users-previous');
    this.nextButton = document.getElementById('admin-users-next');
    this.refreshButton = document.getElementById('admin-users-refresh');
    this.page = 1;
    this.pageSize = 25;
    this.totalProfiles = 0;

    this.previousButton.addEventListener('click', () => this.loadPage(this.page - 1));
    this.nextButton.addEventListener('click', () => this.loadPage(this.page + 1));
    this.refreshButton.addEventListener('click', () => this.loadPage(this.page));
  }

  async initialize() {
    await this.loadPage(1);
  }

  async loadPage(page) {
    this.setStatus('Carregando perfis e estatísticas...', 'info');
    this.setControlsDisabled(true);
    try {
      const data = await getAdminUserProfiles(page, this.pageSize);
      if (!data.summary || !Array.isArray(data.users)) {
        throw new Error('O serviço administrativo retornou dados inválidos.');
      }

      this.totalProfiles = Number(data.summary.total_profiles) || 0;
      const lastPage = Math.max(1, Math.ceil(this.totalProfiles / this.pageSize));
      if (page > lastPage) {
        return await this.loadPage(lastPage);
      }
      this.page = page;
      this.render(data);
      this.status.classList.add('d-none');
      return true;
    } catch (error) {
      console.error('Falha ao carregar perfis administrativos:', error);
      this.setStatus(`Não foi possível carregar os perfis: ${error.message}`, 'danger');
      this.tableContainer.replaceChildren();
      return false;
    } finally {
      this.setControlsDisabled(false);
    }
  }

  render(data) {
    const summary = data.summary;
    this.summaryContainer.replaceChildren(
      createMetric('Perfis cadastrados', formatNumber(summary.total_profiles), 'bi-people-fill'),
      createMetric('Ativos nos últimos 30 dias', formatNumber(summary.active_profiles_last_30_days), 'bi-activity'),
      createMetric('Simulados nos últimos 30 dias', formatNumber(summary.exams_last_30_days), 'bi-calendar2-check-fill'),
      createMetric('Média geral dos simulados', summary.overall_average_score == null
        ? '—'
        : `${formatNumber(summary.overall_average_score)}%`, 'bi-graph-up-arrow')
    );

    this.tableContainer.replaceChildren();
    if (data.users.length === 0) {
      const emptyState = document.createElement('p');
      emptyState.className = 'admin-empty-state';
      emptyState.textContent = 'Nenhum perfil encontrado.';
      this.tableContainer.appendChild(emptyState);
    } else {
      this.tableContainer.appendChild(this.createUsersTable(data.users));
    }

    const pageCount = Math.max(1, Math.ceil(this.totalProfiles / this.pageSize));
    this.pageLabel.textContent = `Página ${this.page} de ${pageCount} · ${this.totalProfiles} perfis`;
    this.previousButton.disabled = this.page <= 1;
    this.nextButton.disabled = this.page >= pageCount;
  }

  createUsersTable(users) {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-responsive';
    const table = document.createElement('table');
    table.className = 'table table-dark table-hover align-middle admin-users-table';

    const headers = [
      'Perfil',
      'Cadastro',
      'Último acesso',
      'Simulados · treinos',
      'Média · melhor',
      'Aprovação',
      'Questões respondidas',
      'Certificações',
      'Simulados (30 dias)',
      'Tempo médio',
      'Último simulado',
      'Ação'
    ];
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    headers.forEach(label => {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = label;
      headerRow.appendChild(cell);
    });
    thead.appendChild(headerRow);

    const tbody = document.createElement('tbody');
    users.forEach(profile => tbody.appendChild(this.createUserRow(profile)));
    table.append(thead, tbody);
    wrapper.appendChild(table);
    return wrapper;
  }

  createUserRow(profile) {
    const row = document.createElement('tr');
    const profileCell = document.createElement('th');
    profileCell.scope = 'row';
    profileCell.className = 'admin-profile-cell';
    const name = document.createElement('strong');
    name.textContent = profile.display_name || 'Sem nome';
    const email = document.createElement('span');
    email.textContent = profile.email || 'Email indisponível';
    profileCell.append(name, email);
    row.appendChild(profileCell);

    const values = [
      formatDate(profile.account_created_at),
      formatDate(profile.last_sign_in_at),
      `${formatNumber(profile.submitted_exams)} · ${formatNumber(profile.training_sessions)}`,
      profile.average_score == null
        ? '—'
        : `${formatNumber(profile.average_score)}% · ${formatNumber(profile.best_score)}%`,
      profile.pass_rate == null ? '—' : `${formatNumber(profile.pass_rate)}%`,
      formatNumber(profile.answered_questions),
      formatNumber(profile.certifications_attempted),
      formatNumber(profile.exams_last_30_days),
      formatDuration(profile.average_time_seconds),
      formatDate(profile.last_exam_at)
    ];
    values.forEach(value => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.appendChild(cell);
    });

    const actionCell = document.createElement('td');
    const isMasterAccount = profile.email?.toLowerCase() === ADMIN_EMAIL;
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'btn btn-sm btn-outline-danger';
    deleteButton.textContent = isMasterAccount ? 'Master' : 'Excluir';
    deleteButton.disabled = isMasterAccount;
    deleteButton.setAttribute('aria-label', isMasterAccount
      ? 'Conta administradora protegida'
      : `Excluir o perfil ${profile.email || profile.display_name}`);
    if (!isMasterAccount) {
      deleteButton.addEventListener('click', () => this.confirmDelete(profile));
    }
    actionCell.appendChild(deleteButton);
    row.appendChild(actionCell);
    return row;
  }

  async confirmDelete(profile) {
    const label = profile.email || profile.display_name || 'este perfil';
    const confirmed = window.confirm(
      `Excluir permanentemente ${label}?\n\nA conta e todo o histórico de simulados e respostas serão apagados. Esta ação não pode ser desfeita.`
    );
    if (!confirmed) return;

    this.setStatus(`Excluindo ${label} e o histórico associado...`, 'info');
    this.setControlsDisabled(true);
    try {
      await deleteAdminUserProfile(profile.user_id);
      const refreshed = await this.loadPage(this.page);
      if (refreshed) {
        this.setStatus(`Perfil ${label} e histórico excluídos.`, 'success');
      } else {
        this.setStatus(
          `Perfil ${label} excluído, mas a lista não pôde ser atualizada. Use Atualizar para recarregá-la.`,
          'warning'
        );
      }
    } catch (error) {
      console.error('Falha ao excluir perfil administrativo:', error);
      this.setStatus(`Não foi possível excluir o perfil: ${error.message}`, 'danger');
      this.setControlsDisabled(false);
    }
  }

  setStatus(message, variant) {
    this.status.textContent = message;
    this.status.className = `alert alert-${variant} admin-users-status`;
    this.status.classList.remove('d-none');
  }

  setControlsDisabled(disabled) {
    this.previousButton.disabled = disabled || this.page <= 1;
    this.nextButton.disabled = disabled ||
      this.page >= Math.max(1, Math.ceil(this.totalProfiles / this.pageSize));
    this.refreshButton.disabled = disabled;
  }
}
