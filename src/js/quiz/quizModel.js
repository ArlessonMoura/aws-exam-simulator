// Quiz Model - AWS Certification Simulator
// Modelo interno consistente de questões

/**
 * Modelo interno de questão
 * Este modelo é agnóstico à fonte (JSON ou Supabase)
 */
export class Question {
    constructor(data) {
        this.id = data.id;
        this.enunciado = data.enunciado;
        this.tipo = data.tipo; // 'unica' or 'multipla'
        this.alternativas = data.alternativas.map(alt => ({
            id: alt.id,
            texto: alt.texto
        }));
        this.respostasCorretas = [...data.respostasCorretas];
        this.explicacao = data.explicacao;
        this.certification = data.certification || null;
        this.domain = data.domain || data.dominio || null;
    }

    /**
     * Verifica se uma resposta está correta
     * @param {Array<string>} userAnswers - IDs das respostas do usuário
     * @returns {boolean} - true se a resposta estiver correta
     */
    isCorrect(userAnswers) {
        if (!Array.isArray(userAnswers)) {
            return false;
        }

        // Comparar arrays (ignorando ordem)
        const sortedCorrect = [...this.respostasCorretas].sort();
        const sortedUser = [...userAnswers].sort();

        return (
            sortedCorrect.length === sortedUser.length &&
            sortedCorrect.every((val, index) => val === sortedUser[index])
        );
    }

    /**
     * Retorna as respostas que o usuário errou
     * @param {Array<string>} userAnswers - IDs das respostas do usuário
     * @returns {Object} - { missing: Array<string>, extra: Array<string> }
     */
    getWrongAnswers(userAnswers) {
        if (!Array.isArray(userAnswers)) {
            return {
                missing: [...this.respostasCorretas],
                extra: []
            };
        }

        const missing = this.respostasCorretas.filter(
            id => !userAnswers.includes(id)
        );
        const extra = userAnswers.filter(
            id => !this.respostasCorretas.includes(id)
        );

        return { missing, extra };
    }
}

/**
 * Modelo de resultado de uma questão
 */
export class QuestionResult {
    constructor(question, userAnswers, isCorrect) {
        this.question = question;
        this.userAnswers = userAnswers || [];
        this.isCorrect = isCorrect;
        this.timestamp = new Date().toISOString();
    }

    /**
     * Retorna as respostas incorretas
     * @returns {Object} - { missing: Array<string>, extra: Array<string> }
     */
    getWrongAnswers() {
        return this.question.getWrongAnswers(this.userAnswers);
    }
}

/**
 * Modelo de resultado geral do quiz
 */
export class QuizResult {
    constructor(config) {
        this.totalQuestions = config.totalQuestions;
        this.correctAnswers = 0;
        this.wrongAnswers = 0;
        this.unanswered = 0;
        this.percentage = 0;
        this.duration = config.duration || 0;
        this.mode = config.mode; // 'training' or 'exam'
        this.certification = config.certification || null;
        this.domain = config.domain || null;
        this.questionResults = [];
        this.startTime = config.startTime;
        this.endTime = null;
    }

    /**
     * Adiciona o resultado de uma questão
     * @param {QuestionResult} questionResult - Resultado da questão
     */
    addQuestionResult(questionResult) {
        this.questionResults.push(questionResult);

        if (questionResult.isCorrect) {
            this.correctAnswers++;
        } else if (questionResult.userAnswers.length > 0) {
            this.wrongAnswers++;
        } else {
            this.unanswered++;
        }

        this.calculatePercentage();
    }

    /**
     * Calcula a porcentagem de acertos
     */
    calculatePercentage() {
        if (this.totalQuestions === 0) {
            this.percentage = 0;
            return;
        }

        this.percentage = Math.round(
            (this.correctAnswers / this.totalQuestions) * 100
        );
    }

    /**
     * Finaliza o quiz
     */
    finish() {
        this.endTime = new Date().toISOString();
        if (this.startTime) {
            const start = new Date(this.startTime);
            const end = new Date(this.endTime);
            this.duration = Math.round((end - start) / 1000); // em segundos
        }
    }

    /**
     * Retorna o desempenho por domínio (se disponível)
     * @returns {Object} - Desempenho agrupado por domínio
     */
    getDomainPerformance() {
        const domainStats = {};

        this.questionResults.forEach(result => {
            const domain = result.question.domain || 'unknown';
            
            if (!domainStats[domain]) {
                domainStats[domain] = {
                    total: 0,
                    correct: 0,
                    wrong: 0,
                    unanswered: 0
                };
            }

            domainStats[domain].total++;

            if (result.isCorrect) {
                domainStats[domain].correct++;
            } else if (result.userAnswers.length > 0) {
                domainStats[domain].wrong++;
            } else {
                domainStats[domain].unanswered++;
            }
        });

        // Calcular porcentagens
        Object.keys(domainStats).forEach(domain => {
            const stats = domainStats[domain];
            stats.percentage = stats.total > 0 
                ? Math.round((stats.correct / stats.total) * 100)
                : 0;
        });

        return domainStats;
    }
}

/**
 * Configuração do Quiz
 */
export class QuizConfig {
    constructor(options = {}) {
        this.mode = options.mode || 'training'; // 'training' or 'exam'
        this.totalQuestions = options.totalQuestions || 10;
        this.timeLimit = options.timeLimit || null; // em segundos, null para sem limite
        this.certification = options.certification || null;
        this.domain = options.domain || null;
        this.shuffleQuestions = options.shuffleQuestions || false;
        this.showImmediateFeedback = options.mode === 'training';
    }
}