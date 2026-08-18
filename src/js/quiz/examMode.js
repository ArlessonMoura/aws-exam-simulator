// Exam Mode - AWS Certification Simulator
// Modo simulado com cronômetro e correção posterior

import { QuizEngine } from './quizEngine.js';

/**
 * Exam Mode - Gerencia o fluxo de simulado
 * Correção apenas após entrega
 */
export class ExamMode {
    constructor(quizEngine, timeLimit) {
        this.quizEngine = quizEngine;
        this.timeLimit = timeLimit; // em segundos
        this.currentAnswer = [];
        this.isExamSubmitted = false;
        this.currentResult = null;
        this.callbacks = {
            onTimerUpdate: null,
            onTimeExpired: null,
            onExamSubmitted: null,
            onNavigationPanelUpdate: null
        };
    }

    /**
     * Inicia o modo simulado
     */
    start() {
        // Configurar Quiz Engine para modo exam
        this.quizEngine.setCallbacks({
            onQuestionChange: this.handleQuestionChange.bind(this),
            onProgress: this.handleProgress.bind(this),
            onTimerUpdate: this.handleTimerUpdate.bind(this),
            onTimeExpired: this.handleTimeExpired.bind(this),
            onQuizFinished: this.handleQuizFinished.bind(this)
        });

        // Configurar limite de tempo
        if (this.timeLimit) {
            this.quizEngine.config.timeLimit = this.timeLimit;
        }

        this.quizEngine.start();
        this.resetCurrentQuestion();
    }

    /**
     * Reseta o estado da questão atual
     */
    resetCurrentQuestion() {
        this.currentAnswer = [];
    }

    /**
     * Seleciona uma alternativa
     * @param {string} alternativeId - ID da alternativa
     */
    selectAlternative(alternativeId) {
        if (this.isExamSubmitted) {
            return; // Não permite mudar após entrega
        }

        const currentQuestion = this.quizEngine.getCurrentQuestion();
        if (!currentQuestion) {
            return;
        }

        if (currentQuestion.tipo === 'unica') {
            // Questão única: apenas uma seleção
            this.currentAnswer = [alternativeId];
        } else {
            // Questão múltipla: toggle da seleção
            const index = this.currentAnswer.indexOf(alternativeId);
            if (index > -1) {
                this.currentAnswer.splice(index, 1);
            } else {
                this.currentAnswer.push(alternativeId);
            }
        }

        // Registrar resposta no engine imediatamente
        this.quizEngine.submitAnswer(this.currentAnswer);
        
        // Notificar atualização do painel de navegação
        this.notifyNavigationPanelUpdate();
    }

    /**
     * Seleciona uma alternativa (versão com força para checkbox)
     * @param {string} alternativeId - ID da alternativa
     * @param {boolean} forceSelect - Força seleção/deseleção
     */
    selectAlternative(alternativeId, forceSelect = null) {
        if (this.isExamSubmitted) {
            return;
        }

        const currentQuestion = this.quizEngine.getCurrentQuestion();
        if (!currentQuestion) {
            return;
        }

        if (currentQuestion.tipo === 'unica') {
            this.currentAnswer = [alternativeId];
        } else {
            if (forceSelect !== null) {
                const index = this.currentAnswer.indexOf(alternativeId);
                if (forceSelect && index === -1) {
                    this.currentAnswer.push(alternativeId);
                } else if (!forceSelect && index > -1) {
                    this.currentAnswer.splice(index, 1);
                }
            } else {
                const index = this.currentAnswer.indexOf(alternativeId);
                if (index > -1) {
                    this.currentAnswer.splice(index, 1);
                } else {
                    this.currentAnswer.push(alternativeId);
                }
            }
        }

        this.quizEngine.submitAnswer(this.currentAnswer);
        this.notifyNavigationPanelUpdate();
    }

    /**
     * Avança para a próxima questão
     */
    nextQuestion() {
        if (this.isExamSubmitted) {
            return false;
        }

        const hasNext = this.quizEngine.nextQuestion();
        if (hasNext) {
            this.resetCurrentQuestion();
            // Carregar resposta existente se houver
            const currentQuestion = this.quizEngine.getCurrentQuestion();
            if (currentQuestion) {
                this.currentAnswer = this.quizEngine.getUserAnswers(currentQuestion.id);
            }
        }
        return hasNext;
    }

    /**
     * Volta para a questão anterior
     */
    previousQuestion() {
        if (this.isExamSubmitted) {
            return false;
        }

        const hasPrevious = this.quizEngine.previousQuestion();
        if (hasPrevious) {
            this.resetCurrentQuestion();
            // Carregar resposta existente se houver
            const currentQuestion = this.quizEngine.getCurrentQuestion();
            if (currentQuestion) {
                this.currentAnswer = this.quizEngine.getUserAnswers(currentQuestion.id);
            }
        }
        return hasPrevious;
    }

    /**
     * Vai para uma questão específica
     * @param {number} index - Índice da questão
     */
    goToQuestion(index) {
        if (this.isExamSubmitted) {
            return false;
        }

        const success = this.quizEngine.goToQuestion(index);
        if (success) {
            this.resetCurrentQuestion();
            // Carregar resposta existente se houver
            const currentQuestion = this.quizEngine.getCurrentQuestion();
            if (currentQuestion) {
                this.currentAnswer = this.quizEngine.getUserAnswers(currentQuestion.id);
            }
        }
        return success;
    }

    /**
     * Marca a questão atual para revisão
     */
    markForReview() {
        if (this.isExamSubmitted) {
            return;
        }

        this.quizEngine.markForReview();
        this.notifyNavigationPanelUpdate();
    }

    /**
     * Desmarca a questão atual para revisão
     */
    unmarkForReview() {
        if (this.isExamSubmitted) {
            return;
        }

        this.quizEngine.unmarkForReview();
        this.notifyNavigationPanelUpdate();
    }

    /**
     * Verifica se pode entregar o exame
     * @returns {Object} - { canSubmit: boolean, reason: string }
     */
    canSubmit() {
        if (this.isExamSubmitted) {
            return { canSubmit: false, reason: 'Exame já entregue' };
        }

        const canFinish = this.quizEngine.canFinish();
        if (!canFinish.canFinish) {
            return canFinish;
        }

        return { canSubmit: true, reason: '' };
    }

    /**
     * Entrega o exame
     */
    submitExam() {
        if (this.isExamSubmitted) {
            return false;
        }

        const canSubmit = this.canSubmit();
        if (!canSubmit.canSubmit) {
            return false;
        }

        this.isExamSubmitted = true;
        this.quizEngine.finish();

        if (this.callbacks.onExamSubmitted) {
            this.callbacks.onExamSubmitted(this.quizEngine.getResult());
        }

        return true;
    }

    /**
     * Handler para mudança de questão
     */
    handleQuestionChange(data) {
        this.resetCurrentQuestion();
        // Carregar resposta existente se houver
        if (data.question) {
            this.currentAnswer = this.quizEngine.getUserAnswers(data.question.id);
        }
    }

    /**
     * Handler para progresso
     */
    handleProgress(progress) {
        this.notifyNavigationPanelUpdate();
    }

    /**
     * Handler para atualização do timer
     */
    handleTimerUpdate(timeRemaining) {
        if (this.callbacks.onTimerUpdate) {
            this.callbacks.onTimerUpdate(timeRemaining);
        }
    }

    /**
     * Handler para expiração do tempo
     */
    handleTimeExpired() {
        if (this.callbacks.onTimeExpired) {
            this.callbacks.onTimeExpired();
        }
        
        // Auto-submeter quando o tempo expira
        this.submitExam();
    }

    /**
     * Handler para finalização do quiz
     */
    handleQuizFinished(result) {
        this.isExamSubmitted = true;
        if (this.callbacks.onExamSubmitted) {
            this.callbacks.onExamSubmitted(result);
        }
    }

    /**
     * Notifica atualização do painel de navegação
     */
    notifyNavigationPanelUpdate() {
        if (this.callbacks.onNavigationPanelUpdate) {
            this.callbacks.onNavigationPanelUpdate(this.getNavigationState());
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
     * @returns {Object} - Estado atual do modo simulado
     */
    getState() {
        const currentQuestion = this.quizEngine.getCurrentQuestion();
        return {
            currentQuestion,
            currentAnswer: [...this.currentAnswer],
            isExamSubmitted: this.isExamSubmitted,
            progress: this.quizEngine.getProgress(),
            timeRemaining: this.quizEngine.timeRemaining,
            formattedTime: this.quizEngine.getFormattedTimeRemaining(),
            currentQuestionIndex: this.quizEngine.currentQuestionIndex,
            totalQuestions: this.quizEngine.questions.length,
            isMarked: currentQuestion ? this.quizEngine.isMarkedForReview(currentQuestion.id) : false
        };
    }

    /**
     * Retorna o estado do painel de navegação
     * @returns {Object} - Estado do painel de navegação
     */
    getNavigationState() {
        const questions = this.quizEngine.questions;
        const navigationState = questions.map((question, index) => {
            const userAnswers = this.quizEngine.getUserAnswers(question.id);
            const isAnswered = userAnswers.length > 0;
            const isMarked = this.quizEngine.isMarkedForReview(question.id);
            const isCurrent = index === this.quizEngine.currentQuestionIndex;

            return {
                index,
                id: question.id,
                isAnswered,
                isMarked,
                isCurrent
            };
        });

        return {
            questions: navigationState,
            currentIndex: this.quizEngine.currentQuestionIndex,
            total: this.quizEngine.questions.length,
            answered: this.quizEngine.getProgress().answered,
            marked: this.quizEngine.markedForReview.size
        };
    }

    /**
     * Retorna as estatísticas do exame
     * @returns {Object} - Estatísticas
     */
    getStatistics() {
        const progress = this.quizEngine.getProgress();
        const result = this.quizEngine.getResult();

        if (!result) {
            return {
                answered: progress.answered,
                total: progress.total,
                percentage: progress.percentage,
                timeRemaining: this.quizEngine.timeRemaining
            };
        }

        return {
            answered: progress.answered,
            total: progress.total,
            percentage: progress.percentage,
            correct: result.correctAnswers,
            wrong: result.wrongAnswers,
            unanswered: result.unanswered,
            timeRemaining: this.quizEngine.timeRemaining,
            duration: result.duration
        };
    }
}