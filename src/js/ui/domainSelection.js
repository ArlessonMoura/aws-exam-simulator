// Domain Selection UI
// Interface para seleção de domínios de conhecimento

/**
 * Classe para gerenciar a seleção de domínios
 */
export class DomainSelection {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.domains = [];
    this.selectedDomains = new Set();
    this.onDomainsSelected = null;
  }

  /**
   * Inicializa a seleção de domínios
   * @param {Array} domains - Array de domínios
   */
  initialize(domains) {
    if (!this.container) {
      console.error('Container não encontrado:', this.containerId);
      return;
    }

    this.domains = domains || [];
    this.selectedDomains.clear();
    this.render();
  }

  /**
   * Renderiza os domínios na interface
   */
  render() {
    if (!this.container) return;

    this.container.innerHTML = '';

    if (this.domains.length === 0) {
      this.container.innerHTML = `
        <div class="alert alert-info">
          <i class="bi bi-info-circle me-2"></i>
          Nenhum domínio disponível.
        </div>
      `;
      return;
    }

    const container = document.createElement('div');
    container.className = 'domain-grid row g-2';

    this.domains.forEach(domain => {
      const card = this.createDomainCard(domain);
      const column = document.createElement('div');
      column.className = 'col-12 col-sm-6';
      column.appendChild(card);
      container.appendChild(column);
    });

    // Adiciona botão "Todos"
    const allButton = this.createAllButton();
    container.insertBefore(allButton, container.firstChild);

    this.container.appendChild(container);
  }

  /**
   * Cria um card de domínio
   * @param {Object} domain - Dados do domínio
   * @returns {HTMLElement} - Elemento do card
   */
  createDomainCard(domain) {
    const card = document.createElement('div');
    card.className = 'card domain-card';
    card.setAttribute('data-domain-id', domain.id);

    card.innerHTML = `
      <div class="card-body">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h6 class="card-title mb-1">${domain.name}</h6>
            <small class="text-muted">${domain.weight}% do exame</small>
          </div>
          <div class="form-check">
            <input class="form-check-input domain-checkbox" type="checkbox" 
                   id="domain-${domain.id}"
                   data-domain-id="${domain.id}">
            <label class="form-check-label" for="domain-${domain.id}"></label>
          </div>
        </div>
      </div>
    `;

    // Adiciona event listener
    const checkbox = card.querySelector('.domain-checkbox');
    checkbox.addEventListener('change', (e) => {
      this.toggleDomain(domain.id, e.target.checked);
    });

    return card;
  }

  /**
   * Cria o botão "Todos"
   * @returns {HTMLElement} - Elemento do botão
   */
  createAllButton() {
    const button = document.createElement('button');
    button.className = 'btn btn-outline-primary btn-sm col-12 text-start';
    button.innerHTML = '<i class="bi bi-check-all me-1"></i>Selecionar todos';
    button.addEventListener('click', () => this.selectAll());
    return button;
  }

  /**
   * Alterna a seleção de um domínio
   * @param {string} domainId - ID do domínio
   * @param {boolean} selected - Se está selecionado
   */
  toggleDomain(domainId, selected) {
    if (selected) {
      this.selectedDomains.add(domainId);
    } else {
      this.selectedDomains.delete(domainId);
    }

    // Atualiza visualmente
    const card = document.querySelector(`[data-domain-id="${domainId}"]`);
    if (card) {
      if (selected) {
        card.classList.add('border-primary', 'border-2');
      } else {
        card.classList.remove('border-primary', 'border-2');
      }
    }

    // Chama callback
    if (this.onDomainsSelected) {
      this.onDomainsSelected(Array.from(this.selectedDomains));
    }
  }

  /**
   * Seleciona todos os domínios
   */
  selectAll() {
    this.domains.forEach(domain => {
      this.selectedDomains.add(domain.id);
    });

    // Atualiza checkboxes
    document.querySelectorAll('.domain-checkbox').forEach(checkbox => {
      checkbox.checked = true;
    });

    // Atualiza visualmente
    document.querySelectorAll('.domain-card').forEach(card => {
      card.classList.add('border-primary', 'border-2');
    });

    // Chama callback
    if (this.onDomainsSelected) {
      this.onDomainsSelected(Array.from(this.selectedDomains));
    }
  }

  /**
   * Deseleciona todos os domínios
   */
  deselectAll() {
    this.selectedDomains.clear();

    // Atualiza checkboxes
    document.querySelectorAll('.domain-checkbox').forEach(checkbox => {
      checkbox.checked = false;
    });

    // Atualiza visualmente
    document.querySelectorAll('.domain-card').forEach(card => {
      card.classList.remove('border-primary', 'border-2');
    });

    // Chama callback
    if (this.onDomainsSelected) {
      this.onDomainsSelected([]);
    }
  }

  /**
   * Define o callback quando domínios são selecionados
   * @param {Function} callback - Função de callback
   */
  onSelection(callback) {
    this.onDomainsSelected = callback;
  }

  /**
   * Obtém os domínios selecionados
   * @returns {Array} - Array de IDs de domínios selecionados
   */
  getSelectedDomains() {
    return Array.from(this.selectedDomains);
  }

  /**
   * Obtém os objetos de domínios selecionados
   * @returns {Array} - Array de objetos de domínios
   */
  getSelectedDomainObjects() {
    return this.domains.filter(domain => 
      this.selectedDomains.has(domain.id)
    );
  }

  /**
   * Define domínios pré-selecionados
   * @param {Array} domainIds - Array de IDs de domínios
   */
  setSelectedDomains(domainIds) {
    this.selectedDomains.clear();
    domainIds.forEach(id => this.selectedDomains.add(id));

    // Atualiza checkboxes
    document.querySelectorAll('.domain-checkbox').forEach(checkbox => {
      const domainId = checkbox.getAttribute('data-domain-id');
      checkbox.checked = this.selectedDomains.has(domainId);
    });

    // Atualiza visualmente
    document.querySelectorAll('.domain-card').forEach(card => {
      const domainId = card.getAttribute('data-domain-id');
      if (this.selectedDomains.has(domainId)) {
        card.classList.add('border-primary', 'border-2');
      } else {
        card.classList.remove('border-primary', 'border-2');
      }
    });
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
   * Mostra um indicador de carregamento
   */
  showLoading() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="text-center py-4">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Carregando...</span>
        </div>
        <p class="mt-2 text-muted">Carregando domínios...</p>
      </div>
    `;
  }

  /**
   * Limpa a seleção
   */
  clearSelection() {
    this.deselectAll();
  }
}

export default DomainSelection;