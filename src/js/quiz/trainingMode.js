// Training Mode - AWS Certification Simulator
// Modo de treino com correção imediata

import { QuizEngine } from './quizEngine.js';

/**
 * Training Mode - Gerencia o fluxo de treino
 * Correção imediata após cada resposta
 */
export class TrainingMode {
    constructor(quizEngine) {
        this.quizEngine = quizEngine;
        this.currentAnswer = [];
        this.isAnswerConfirmed = false;
        this.currentResult = null;
        this.callbacks = {
            onAnswerConfirmed: null,
            onExplanationShown: null,
            onQuestionCompleted: null
        };
    }

    /**
     * Inicia o modo de treino
     */
    start() {
        this.quizEngine.setCallbacks({
            onQuestionChange: this.handleQuestionChange.bind(this),
            onProgress: this.handleProgress.bind(this),
            onQuizFinished: this.handleQuizFinished.bind(this)
        });

        this.quizEngine.start();
        this.resetCurrentQuestion();
    }

    /**
     * Reseta o estado da questão atual
     */
    resetCurrentQuestion() {
        this.currentAnswer = [];
        this.isAnswerConfirmed = false;
        this.currentResult = null;
    }

    /**
     * Seleciona uma alternativa
     * @param {string} alternativeId - ID da alternativa
     * @param {boolean} forceSelect - Força seleção (usado para checkbox)
     */
    selectAlternative(alternativeId, forceSelect = null) {
        if (this.isAnswerConfirmed) {
            return; // Não permite mudar após confirmação
        }

        const currentQuestion = this.quizEngine.getCurrentQuestion();
        if (!currentQuestion) {
            return;
        }

        if (currentQuestion.tipo === 'unica') {
            // Questão única: apenas uma seleção
            this.currentAnswer = [alternativeId];
        } else {
            // Questão múltipla
            if (forceSelect !== null) {
                // Forçar estado específico (usado para checkbox do UI)
                const index = this.currentAnswer.indexOf(alternativeId);
                if (forceSelect && index === -1) {
                    this.currentAnswer.push(alternativeId);
                } else if (!forceSelect && index > -1) {
                    this.currentAnswer.splice(index, 1);
                }
            } else {
                // Toggle normal
                const index = this.currentAnswer.indexOf(alternativeId);
                if (index > -1) {
                    this.currentAnswer.splice(index, 1);
                } else {
                    this.currentAnswer.push(alternativeId);
                }
            }
        }
    }

    /**
     * Confirma a resposta e mostra correção
     */
    confirmAnswer() {
        if (this.currentAnswer.length === 0) {
            return false; // Não permite confirmar sem resposta
        }

        const currentQuestion = this.quizEngine.getCurrentQuestion();
        if (!currentQuestion) {
            return false;
        }

        // Registrar resposta no engine
        this.quizEngine.submitAnswer(this.currentAnswer);

        // Verificar correção
        const isCorrect = currentQuestion.isCorrect(this.currentAnswer);
        this.currentResult = {
            isCorrect,
            userAnswers: [...this.currentAnswer],
            correctAnswers: [...currentQuestion.respostasCorretas],
            explanation: currentQuestion.explicacao
        };

        this.isAnswerConfirmed = true;

        // Notificar confirmação
        if (this.callbacks.onAnswerConfirmed) {
            this.callbacks.onAnswerConfirmed(this.currentResult);
        }

        return true;
    }

    /**
     * Avança para a próxima questão
     */
    nextQuestion() {
        if (!this.isAnswerConfirmed) {
            return false; // Deve confirmar antes de avançar
        }

        const hasNext = this.quizEngine.nextQuestion();
        if (hasNext) {
            this.resetCurrentQuestion();
        } else {
            // Última questão, finalizar
            this.quizEngine.finish();
        }

        return hasNext;
    }

    /**
     * Volta para a questão anterior
     */
    previousQuestion() {
        if (this.isAnswerConfirmed) {
            return false; // Não permite voltar após confirmação
        }

        return this.quizEngine.previousQuestion();
    }

    /**
     * Retorna à questão anterior mesmo após confirmação
     * Usado para revisão
     */
    goToQuestionForReview(index) {
        return this.quizEngine.goToQuestion(index);
    }

    /**
     * Pula a questão atual
     */
    skipQuestion() {
        if (this.isAnswerConfirmed) {
            return false;
        }

        // Registrar como não respondida
        this.quizEngine.submitAnswer([]);
        this.isAnswerConfirmed = true;
        this.currentResult = {
            isCorrect: false,
            userAnswers: [],
            correctAnswers: [...this.quizEngine.getCurrentQuestion().respostasCorretas],
            explanation: this.quizEngine.getCurrentQuestion().explicacao,
            skipped: true
        };

        if (this.callbacks.onAnswerConfirmed) {
            this.callbacks.onAnswerConfirmed(this.currentResult);
        }

        return true;
    }

    /**
     * Handler para mudança de questão
     */
    handleQuestionChange(data) {
        this.resetCurrentQuestion();
    }

    /**
     * Handler para progresso
     */
    handleProgress(progress) {
        // Progresso pode ser usado para atualizar UI
    }

    /**
     * Handler para finalização do quiz
     */
    handleQuizFinished(result) {
        if (this.callbacks.onQuestionCompleted) {
            this.callbacks.onQuestionCompleted(result);
        }
    }

    /**
     * Configura callbacks
     * @param {Object} callbacks - Objeto com callbacks
     */
    setCallbacks(callbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }

    /**
     * Retorna o estado atual
     * @returns {Object} - Estado atual do modo treino
     */
    getState() {
        const currentQuestion = this.quizEngine.getCurrentQuestion();
        return {
            currentQuestion,
            currentAnswer: [...this.currentAnswer],
            isAnswerConfirmed: this.isAnswerConfirmed,
            currentResult: this.currentResult,
            progress: this.quizEngine.getProgress(),
            canConfirm: this.currentAnswer.length > 0 && !this.isAnswerConfirmed,
            canNext: this.isAnswerConfirmed,
            canPrevious: !this.isAnswerConfirmed && this.quizEngine.currentQuestionIndex > 0,
            canSkip: !this.isAnswerConfirmed
        };
    }

    /**
     * Verifica se a resposta atual está correta (sem confirmar)
     * @returns {boolean|null} - true/false se houver resposta, null se não
     */
    checkCurrentAnswer() {
        if (this.currentAnswer.length === 0) {
            return null;
        }

        const currentQuestion = this.quizEngine.getCurrentQuestion();
        if (!currentQuestion) {
            return null;
        }

        return currentQuestion.isCorrect(this.currentAnswer);
    }

    /**
     * Retorna estatísticas da sessão atual
     * @returns {Object} - Estatísticas
     */
    getStatistics() {
        const progress = this.quizEngine.getProgress();
        const result = this.quizEngine.getResult();

        if (!result) {
            return {
                answered: progress.answered,
                total: progress.total,
                percentage: progress.percentage
            };
        }

        return {
            answered: progress.answered,
            total: progress.total,
            percentage: progress.percentage,
            correct: result.correctAnswers,
            wrong: result.wrongAnswers,
            skipped: result.unanswered
        };
    }
}