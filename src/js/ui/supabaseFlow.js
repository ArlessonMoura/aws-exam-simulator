// Supabase Flow UI
// Interface para fluxo completo de estudo via Supabase

import { CertificationSelection } from './certificationSelection.js';
import { DomainSelection } from './domainSelection.js';
import { getNormalizedQuestions, getNormalizedQuestionsByDomain } from '../repositories/questionRepository.js';

/**
 * Classe para gerenciar o fluxo Supabase
 */
export class SupabaseFlow {
  constructor(certificationContainerId, domainContainerId) {
    this.certificationSelection = new CertificationSelection(certificationContainerId);
    this.domainSelection = new DomainSelection(domainContainerId);
    this.selectedCertification = null;
    this.selectedMode = null;
    this.startQuizCallback = null;
    this.selectionChangeCallback = null;
  }

  /**
   * Inicializa o fluxo Supabase
   */
  async initialize() {
    // Inicializa seleção de certificação
    await this.certificationSelection.initialize();

    // Configura callback de seleção de certificação
    this.certificationSelection.onSelection((cert) => {
      this.onCertificationSelected(cert);
    });
  }

  /**
   * Callback quando uma certificação é selecionada
   * @param {Object} cert - Certificação selecionada
   */
  onCertificationSelected(cert) {
    this.selectedCertification = cert;
    this.selectedMode = cert.mode;
    this.selectionChangeCallback?.(cert);

    // Carrega domínios da certificação
    const domains = cert.domains || [];
    this.domainSelection.initialize(domains);

    // Configura callback de seleção de domínios
    this.domainSelection.onSelection((domainIds) => {
      this.onDomainsSelected(domainIds);
    });
  }

  /**
   * Callback quando domínios são selecionados
   * @param {Array} domainIds - IDs de domínios selecionados
   */
  onDomainsSelected(domainIds) {
    // Em uma implementação completa, isso poderia mostrar pré-visualização
    // ou estatísticas das questões disponíveis
    console.log('Domínios selecionados:', domainIds);
  }

  /**
   * Inicia o quiz com as seleções atuais
   * @param {Object} options - Opções do quiz
   * @param {number} options.questionCount - Quantidade de questões
   * @param {boolean} options.randomize - Se deve embaralhar as questões
   */
  async startQuiz(options = {}) {
    const { questionCount, randomize = true } = options;

    if (!this.selectedCertification) {
      return {
        success: false,
        error: 'Selecione uma certificação antes de iniciar o quiz.'
      };
    }

    const certificationId = this.selectedCertification.id;
    const mode = this.selectedMode;
    const selectedDomains = this.domainSelection.getSelectedDomains();

    try {
      // Obtém questões
      let questions;

      if (mode === 'training' && selectedDomains.length > 0) {
        // Questões por domínios selecionados
        questions = await this.getQuestionsByDomains(selectedDomains);
      } else {
        // Questões de toda a certificação
        questions = await this.getQuestionsByCertification(certificationId);
      }

      if (!questions || questions.length === 0) {
        return {
          success: false,
          error: 'Nenhuma questão encontrada'
        };
      }

      // Simulados usam a quantidade oficial definida para a certificação.
      if (mode === 'exam') {
        const required = this.selectedCertification.total_questions;
        if (questions.length < required) {
          return {
            success: false,
            error: `O simulado completo requer ${required} questões; há ${questions.length} disponíveis para esta certificação.`,
            insufficientQuestions: true
          };
        }
        questions = this.shuffleArray(questions).slice(0, required);
      }

      // Embaralha se necessário
      else if (randomize) {
        questions = this.shuffleArray(questions);
      }

      // Limita quantidade se especificado
      if (questionCount && questions.length > questionCount) {
        questions = questions.slice(0, questionCount);
      }

      // Obtém configuração da certificação
      const config = {
        certificationId: this.selectedCertification.id,
        certificationCode: this.selectedCertification.code,
        certificationName: this.selectedCertification.name,
        mode: mode,
        timeLimit: this.selectedCertification.time_limit_seconds,
        totalQuestions: this.selectedCertification.total_questions,
        selectedDomains: selectedDomains
      };

      // Chama callback para iniciar o quiz
      if (this.startQuizCallback) {
        this.startQuizCallback(questions, config);
      }

      return {
        success: true,
        questions,
        config
      };

    } catch (error) {
      console.error('Erro ao iniciar quiz:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Obtém questões por certificação
   * @param {string} certificationId - ID da certificação
   * @param {number} questionCount - Quantidade de questões
   * @returns {Promise<Array>} - Array de questões
   */
  async getQuestionsByCertification(certificationId) {
    try {
      return await getNormalizedQuestions(certificationId);
    } catch (error) {
      console.error('Erro ao obter questões por certificação:', error);
      throw error;
    }
  }

  /**
   * Obtém questões por domínios
   * @param {Array} domainIds - IDs de domínios
   * @returns {Promise<Array>} - Array de questões
   */
  async getQuestionsByDomains(domainIds) {
    try {
      const allQuestions = [];

      for (const domainId of domainIds) {
        const domainQuestions = await getNormalizedQuestionsByDomain(domainId);
        allQuestions.push(...domainQuestions);
      }

      if (allQuestions.length === 0) {
        console.warn('Nenhuma questão encontrada nos domínios selecionados');
        return [];
      }

      const uniqueQuestions = [...new Map(allQuestions.map(question => [question.id, question])).values()];
      return uniqueQuestions;
    } catch (error) {
      console.error('Erro ao obter questões por domínios:', error);
      throw error;
    }
  }

  /**
   * Embaralha um array
   * @param {Array} array - Array para embaralhar
   * @returns {Array} - Array embaralhado
   */
  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * Define o callback para iniciar o quiz
   * @param {Function} callback - Função de callback
   */
  onStartQuiz(callback) {
    this.startQuizCallback = callback;
  }

  onSelectionChange(callback) {
    this.selectionChangeCallback = callback;
  }

  /**
   * Obtém a certificação selecionada
   * @returns {Object|null} - Certificação selecionada ou null
   */
  getSelectedCertification() {
    return this.selectedCertification;
  }

  /**
   * Obtém o modo selecionado
   * @returns {string|null} - Modo selecionado ou null
   */
  getSelectedMode() {
    return this.selectedMode;
  }

  /**
   * Obtém os domínios selecionados
   * @returns {Array} - Array de IDs de domínios
   */
  getSelectedDomains() {
    return this.domainSelection.getSelectedDomains();
  }

  /**
   * Limpa as seleções
   */
  clearSelections() {
    this.certificationSelection.clearSelection();
    this.domainSelection.clearSelection();
    this.selectedCertification = null;
    this.selectedMode = null;
  }

  /**
   * Recarrega as certificações
   */
  async reload() {
    await this.certificationSelection.reload();
  }
}

export default SupabaseFlow;