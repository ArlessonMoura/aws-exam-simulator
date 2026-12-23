// Quiz Engine - AWS Certification Simulator
// Motor de prova independente da fonte de questões

import { Question, QuestionResult, QuizResult, QuizConfig } from './quizModel.js';

/**
 * Quiz Engine - Gerencia a execução de provas
 * Agnóstico à fonte de questões (JSON ou Supabase)
 */
export class QuizEngine {
    constructor(config) {
        this.config = new QuizConfig(config);
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.userAnswers = {}; // Mapa: questionId -> Array<string>
        this.markedForReview = new Set(); // Set de questionIds
        this.result = null;
        this.isStarted = false;
        this.isFinished = false;
        this.startTime = null;
        this.timerInterval = null;
        this.timeRemaining = null;
        this.callbacks = {
            onQuestionChange: null,
            onProgress: null,
            onTimerUpdate: null,
            onTimeExpired: null,
            onQuizFinished: null
        };
    }

    /**
     * Carrega questões no formato interno
     * @param {Array} questionsData - Array de dados de questões
     */
    loadQuestions(questionsData) {
        // Converter para Question objects
        this.questions = questionsData.map(data => new Question(data));
        
        // Embaralhar se configurado
        if (this.config.shuffleQuestions) {
            this.shuffleArray(this.questions);
        }

        // Limitar quantidade se necessário
        if (this.config.totalQuestions && this.questions.length > this.config.totalQuestions) {
            this.questions = this.questions.slice(0, this.config.totalQuestions);
        }

        // Atualizar config com quantidade real
        this.config.totalQuestions = this.questions.length;
    }

    /**
     * Inicia o quiz
     */
    start() {
        if (this.questions.length === 0) {
            throw new Error('Nenhuma questão carregada');
        }

        this.isStarted = true;
        this.isFinished = false;
        this.currentQuestionIndex = 0;
        this.userAnswers = {};
        this.markedForReview.clear();
        this.startTime = new Date().toISOString();
        this.timeRemaining = this.config.timeLimit;

        // Inicializar resultado
        this.result = new QuizResult({
            totalQuestions: this.questions.length,
            mode: this.config.mode,
            certification: this.config.certification,
            domain: this.config.domain,
            startTime: this.startTime
        });

        // Iniciar timer se configurado
        if (this.config.timeLimit) {
            this.startTimer();
        }

        // Notificar mudança de questão
        this.notifyQuestionChange();
    }

    /**
     * Inicia o timer regressivo
     */
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;

            if (this.callbacks.onTimerUpdate) {
                this.callbacks.onTimerUpdate(this.timeRemaining);
            }

            if (this.timeRemaining <= 0) {
                this.stopTimer();
                if (this.callbacks.onTimeExpired) {
                    this.callbacks.onTimeExpired();
                }
                this.finish();
            }
        }, 1000);
    }

    /**
     * Para o timer
     */
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    /**
     * Retorna a questão atual
     * @returns {Question|null} - Questão atual ou null
     */
    getCurrentQuestion() {
        if (this.currentQuestionIndex >= 0 && this.currentQuestionIndex < this.questions.length) {
            return this.questions[this.currentQuestionIndex];
        }
        return null;
    }

    /**
     * Avança para a próxima questão
     * @returns {boolean} - true se avançou com sucesso
     */
    nextQuestion() {
        if (this.currentQuestionIndex < this.questions.length - 1) {
            this.currentQuestionIndex++;
            this.notifyQuestionChange();
            return true;
        }
        return false;
    }

    /**
     * Volta para a questão anterior
     * @returns {boolean} - true se voltou com sucesso
     */
    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.notifyQuestionChange();
            return true;
        }
        return false;
    }

    /**
     * Vai para uma questão específica
     * @param {number} index - Índice da questão
     * @returns {boolean} - true se navegou com sucesso
     */
    goToQuestion(index) {
        if (index >= 0 && index < this.questions.length) {
            this.currentQuestionIndex = index;
            this.notifyQuestionChange();
            return true;
        }
        return false;
    }

    /**
     * Registra a resposta do usuário para a questão atual
     * @param {Array<string>} answers - Array de IDs das respostas
     */
    submitAnswer(answers) {
        const currentQuestion = this.getCurrentQuestion();
        if (!currentQuestion) {
            return;
        }

        this.userAnswers[currentQuestion.id] = answers || [];
        this.notifyProgress();
    }

    /**
     * Retorna as respostas do usuário para uma questão
     * @param {number|string} questionId - ID da questão
     * @returns {Array<string>} - Array de respostas
     */
    getUserAnswers(questionId) {
        return this.userAnswers[questionId] || [];
    }

    /**
     * Marca a questão atual para revisão
     */
    markForReview() {
        const currentQuestion = this.getCurrentQuestion();
        if (currentQuestion) {
            this.markedForReview.add(currentQuestion.id);
        }
    }

    /**
     * Desmarca a questão atual para revisão
     */
    unmarkForReview() {
        const currentQuestion = this.getCurrentQuestion();
        if (currentQuestion) {
            this.markedForReview.delete(currentQuestion.id);
        }
    }

    /**
     * Verifica se a questão está marcada para revisão
     * @param {number|string} questionId - ID da questão
     * @returns {boolean} - true se marcada para revisão
     */
    isMarkedForReview(questionId) {
        return this.markedForReview.has(questionId);
    }

    /**
     * Calcula o progresso atual
     * @returns {Object} - { answered: number, total: number, percentage: number }
     */
    getProgress() {
        const answered = this.questions.filter(
            question => this.getUserAnswers(question.id).length > 0
        ).length;
        const total = this.questions.length;
        const percentage = total > 0 ? Math.round((answered / total) * 100) : 0;

        return { answered, total, percentage };
    }

    /**
     * Retorna a quantidade de questões não respondidas
     * @returns {number} - Quantidade de questões não respondidas
     */
    getUnansweredCount() {
        return this.questions.length - this.getProgress().answered;
    }

    /**
     * Finaliza o quiz e calcula resultados
     */
    finish() {
        if (this.isFinished) {
            return;
        }

        this.stopTimer();
        this.isFinished = true;

        // Calcular resultados de cada questão
        this.questions.forEach(question => {
            const userAnswers = this.getUserAnswers(question.id);
            const isCorrect = question.isCorrect(userAnswers);
            
            const questionResult = new QuestionResult(question, userAnswers, isCorrect);
            this.result.addQuestionResult(questionResult);
        });

        // Finalizar resultado
        this.result.finish();

        // Notificar conclusão
        if (this.callbacks.onQuizFinished) {
            this.callbacks.onQuizFinished(this.result);
        }
    }

    /**
     * Retorna o resultado do quiz
     * @returns {QuizResult|null} - Resultado ou null se não finalizado
     */
    getResult() {
        return this.result;
    }

    /**
     * Configura callbacks de eventos
     * @param {Object} callbacks - Objeto com callbacks
     */
    setCallbacks(callbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }

    /**
     * Notifica mudança de questão
     */
    notifyQuestionChange() {
        if (this.callbacks.onQuestionChange) {
            this.callbacks.onQuestionChange({
                question: this.getCurrentQuestion(),
                index: this.currentQuestionIndex,
                total: this.questions.length,
                userAnswers: this.getUserAnswers(this.getCurrentQuestion()?.id),
                isMarked: this.isMarkedForReview(this.getCurrentQuestion()?.id)
            });
        }
    }

    /**
     * Notifica progresso
     */
    notifyProgress() {
        if (this.callbacks.onProgress) {
            this.callbacks.onProgress(this.getProgress());
        }
    }

    /**
     * Embaralha um array (Fisher-Yates shuffle)
     * @param {Array} array - Array a ser embaralhado
     */
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    /**
     * Retorna o tempo restante formatado
     * @returns {string} - Tempo formatado (MM:SS)
     */
    getFormattedTimeRemaining() {
        if (this.timeRemaining === null) {
            return '--:--';
        }

        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;

        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Reinicia o quiz
     */
    reset() {
        this.stopTimer();
        this.isStarted = false;
        this.isFinished = false;
        this.currentQuestionIndex = 0;
        this.userAnswers = {};
        this.markedForReview.clear();
        this.result = null;
        this.startTime = null;
        this.timeRemaining = this.config.timeLimit;
    }

    /**
     * Verifica se o quiz pode ser finalizado
     * @returns {Object} - { canFinish: boolean, reason: string }
     */
    canFinish() {
        const unanswered = this.getUnansweredCount();

        if (unanswered > 0) {
            return {
                canFinish: false,
                reason: `${unanswered} questão${unanswered > 1 ? 'ões' : ''} não respondida${unanswered > 1 ? 's' : ''}`
            };
        }

        return { canFinish: true, reason: '' };
    }
}