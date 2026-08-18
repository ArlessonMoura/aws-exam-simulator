// JSON Upload UI - AWS Certification Simulator
// Interface para upload e validação de arquivos JSON

import { 
    validateFileExtension, 
    parseJson, 
    validateJson, 
    sanitizeJsonObject 
} from '../utils/jsonValidator.js';

/**
 * Classe para gerenciar o upload de JSON
 */
export class JsonUploadHandler {
    constructor(elements) {
        this.elements = elements;
        this.jsonContent = null;
        this.validationResult = null;
    }

    /**
     * Manipula a seleção de arquivo
     * @param {Event} event - Evento de change do input file
     */
    handleFileSelect(event) {
        const file = event.target.files[0];
        
        if (!file) {
            this.elements.btnValidateJson.disabled = true;
            this.clearValidationResults();
            return;
        }

        // Validar extensão
        if (!validateFileExtension(file.name)) {
            this.showError('Apenas arquivos .json são aceitos.');
            this.elements.jsonFileInput.value = '';
            this.elements.btnValidateJson.disabled = true;
            return;
        }

        this.elements.btnValidateJson.disabled = false;
        this.clearValidationResults();
    }

    /**
     * Valida e carrega o arquivo JSON
     */
    async validateAndLoad() {
        const file = this.elements.jsonFileInput.files[0];
        
        if (!file) {
            this.showError('Selecione um arquivo JSON primeiro.');
            return;
        }

        // Mostrar loading
        this.elements.btnValidateJson.disabled = true;
        this.elements.btnValidateJson.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Validando...';

        try {
            // Ler arquivo
            const jsonString = await this.readFile(file);
            
            // Parsear JSON
            const parseResult = parseJson(jsonString);
            if (!parseResult.valid) {
                this.showError(parseResult.error);
                return;
            }

            // Sanitizar JSON
            const sanitizedJson = sanitizeJsonObject(parseResult.data);
            this.jsonContent = sanitizedJson;

            // Validar estrutura
            const validationResult = validateJson(sanitizedJson);
            this.validationResult = validationResult;

            // Mostrar resultados
            this.displayValidationResults(validationResult, sanitizedJson);

        } catch (error) {
            this.showError(`Erro ao ler arquivo: ${error.message}`);
        } finally {
            this.elements.btnValidateJson.disabled = false;
            this.elements.btnValidateJson.innerHTML = '<i class="bi bi-check-circle me-2"></i>Validar e Carregar';
        }
    }

    /**
     * Lê o conteúdo de um arquivo
     * @param {File} file - Arquivo a ser lido
     * @returns {Promise<string>} - Conteúdo do arquivo
     */
    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('Erro ao ler arquivo'));
            reader.readAsText(file);
        });
    }

    /**
     * Exibe os resultados da validação
     * @param {Object} validationResult - Resultado da validação
     * @param {Object} jsonContent - Conteúdo JSON validado
     */
    displayValidationResults(validationResult, jsonContent) {
        const { valid, errors, warnings } = validationResult;

        let html = '';

        // Mostrar erros
        if (errors.length > 0) {
            html += `
                <div class="alert alert-danger border-0">
                    <h5 class="alert-heading">
                        <i class="bi bi-exclamation-triangle me-2"></i>
                        ${errors.length} Erro${errors.length > 1 ? 's' : ''} de Validação
                    </h5>
                    <ul class="mb-0">
                        ${errors.map(error => `<li>${this.escapeHtml(error)}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

        // Mostrar avisos
        if (warnings.length > 0) {
            html += `
                <div class="alert alert-warning border-0">
                    <h5 class="alert-heading">
                        <i class="bi bi-exclamation-circle me-2"></i>
                        ${warnings.length} Aviso${warnings.length > 1 ? 's' : ''}
                    </h5>
                    <ul class="mb-0">
                        ${warnings.map(warning => `<li>${this.escapeHtml(warning)}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

        // Se válido, mostrar informações e botões de ação
        if (valid) {
            const questionCount = jsonContent.questoes.length;
            const hasWarnings = warnings.length > 0;

            html += `
                <div class="alert alert-success border-0">
                    <h5 class="alert-heading">
                        <i class="bi bi-check-circle me-2"></i>
                        JSON Válido!
                    </h5>
                    <p class="mb-2">
                        <strong>${jsonContent.nomeSimulado}</strong>
                    </p>
                    <p class="mb-0">
                        ${questionCount} questão${questionCount > 1 ? 'ões' : ''} carregada${questionCount > 1 ? 's' : ''} com sucesso.
                        ${hasWarnings ? '<br><small class="text-warning">Há avisos que você pode querer revisar.</small>' : ''}
                    </p>
                </div>
            `;

            // Informações adicionais
            html += `
                <div class="card border-0 clay-card mb-3">
                    <div class="card-body p-3">
                        <h6 class="card-title h6 mb-3">Informações do Simulado</h6>
                        <div class="row g-2">
                            <div class="col-6 col-md-3">
                                <small class="text-secondary d-block">Nome</small>
                                <strong>${this.escapeHtml(jsonContent.nomeSimulado)}</strong>
                            </div>
                            <div class="col-6 col-md-3">
                                <small class="text-secondary d-block">Questões</small>
                                <strong>${questionCount}</strong>
                            </div>
                            <div class="col-6 col-md-3">
                                <small class="text-secondary d-block">Tags</small>
                                <strong>${jsonContent.tags.length}</strong>
                            </div>
                            <div class="col-6 col-md-3">
                                <small class="text-secondary d-block">Únicas</small>
                                <strong>${this.countQuestionType(jsonContent.questoes, 'unica')}</strong>
                            </div>
                            <div class="col-6 col-md-3">
                                <small class="text-secondary d-block">Múltiplas</small>
                                <strong>${this.countQuestionType(jsonContent.questoes, 'multipla')}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            // Botões de ação
            html += `
                <div class="d-grid gap-2">
                    <button class="btn btn-primary clay-button btn-lg" onclick="window.startQuizFromJson('training')">
                        <i class="bi bi-pencil me-2"></i>Modo Treino
                    </button>
                    <button class="btn btn-success clay-button btn-lg" onclick="window.startQuizFromJson('exam')">
                        <i class="bi bi-clock me-2"></i>Modo Simulado
                    </button>
                </div>
            `;

            // Armazenar JSON globalmente para uso posterior
            window.currentJsonData = jsonContent;
        }

        this.elements.validationResults.innerHTML = html;
        this.elements.validationResults.classList.remove('d-none');
    }

    /**
     * Conta questões por tipo
     * @param {Array} questoes - Array de questões
     * @param {string} tipo - Tipo a contar
     * @returns {number} - Quantidade de questões do tipo
     */
    countQuestionType(questoes, tipo) {
        return questoes.filter(q => q.tipo === tipo).length;
    }

    /**
     * Mostra uma mensagem de erro
     * @param {string} message - Mensagem de erro
     */
    showError(message) {
        this.elements.validationResults.innerHTML = `
            <div class="alert alert-danger border-0">
                <h5 class="alert-heading">
                    <i class="bi bi-exclamation-triangle me-2"></i>Erro
                </h5>
                <p class="mb-0">${this.escapeHtml(message)}</p>
            </div>
        `;
        this.elements.validationResults.classList.remove('d-none');
    }

    /**
     * Limpa os resultados de validação
     */
    clearValidationResults() {
        this.elements.validationResults.innerHTML = '';
        this.elements.validationResults.classList.add('d-none');
        this.jsonContent = null;
        this.validationResult = null;
        if (window.currentJsonData) {
            delete window.currentJsonData;
        }
    }

    /**
     * Escapa HTML para prevenir XSS
     * @param {string} str - String a ser escapada
     * @returns {string} - String escapada
     */
    escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    /**
     * Retorna o conteúdo JSON validado
     * @returns {Object|null} - Conteúdo JSON ou null
     */
    getJsonContent() {
        return this.jsonContent;
    }

    /**
     * Retorna o resultado da validação
     * @returns {Object|null} - Resultado da validação ou null
     */
    getValidationResult() {
        return this.validationResult;
    }
}