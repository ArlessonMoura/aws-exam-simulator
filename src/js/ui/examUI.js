// Exam UI - AWS Certification Simulator
// Interface de usuário para modo simulado

import { ExamMode } from '../quiz/examMode.js';

/**
 * Exam UI - Gerencia a interface do modo simulado
 */
export class ExamUI {
    constructor(elements) {
        this.elements = elements;
        this.examMode = null;
        this.currentQuestions = null;
        this.timerInterval = null;
    }

    /**
     * Inicia o modo simulado com questões
     * @param {Array} questions - Array de questões
     * @param {number} timeLimit - Limite de tempo em segundos
     */
    start(questions, timeLimit) {
        this.currentQuestions = questions;

        // Criar Quiz Engine
        const quizEngine = new QuizEngine({
            mode: 'exam',
            totalQuestions: questions.length,
            timeLimit: timeLimit
        });

        // Carregar questões
        quizEngine.loadQuestions(questions);

        // Criar Exam Mode
        this.examMode = new ExamMode(quizEngine, timeLimit);

        // Configurar callbacks
        this.examMode.setCallbacks({
            onTimerUpdate: this.handleTimerUpdate.bind(this),
            onTimeExpired: this.handleTimeExpired.bind(this),
            onExamSubmitted: this.handleExamSubmitted.bind(this),
            onNavigationPanelUpdate: this.handleNavigationPanelUpdate.bind(this)
        });

        // Iniciar
        this.examMode.start();

        // Mostrar seção de quiz
        this.showQuizSection();
        this.updateUI();
        this.startTimerDisplay();
    }

    /**
     * Mostra a seção de quiz
     */
    showQuizSection() {
        this.elements.homeSection.classList.add('d-none');
        this.elements.jsonUploadSection.classList.add('d-none');
        this.elements.quizSection.classList.remove('d-none');
        this.elements.resultsSection.classList.add('d-none');
    }

    /**
     * Atualiza a interface
     */
    updateUI() {
        const state = this.examMode.getState();
        const currentQuestion = state.currentQuestion;

        if (!currentQuestion) {
            return;
        }

        // Atualizar badges
        this.elements.quizModeBadge.textContent = 'SIMULADO';
        this.elements.quizProgressBadge.textContent = 
            `${state.currentQuestionIndex + 1}/${state.totalQuestions}`;

        // Mostrar timer
        this.elements.quizTimer.classList.remove('d-none');
        this.elements.timerDisplay.textContent = state.formattedTime;

        // Atualizar texto da questão
        this.elements.questionText.textContent = currentQuestion.enunciado;

        // Renderizar alternativas
        this.renderAlternatives(currentQuestion, state);

        // Atualizar botões
        this.updateButtons(state);

        // Esconder explicação (não mostrada durante simulado)
        this.elements.explanationCard.classList.add('d-none');
    }

    /**
     * Renderiza as alternativas
     * @param {Object} question - Questão atual
     * @param {Object} state - Estado atual
     */
    renderAlternatives(question, state) {
        const container = this.elements.alternativesContainer;
        container.innerHTML = '';

        question.alternativas.forEach((alternative, index) => {
            const isSelected = state.currentAnswer.includes(alternative.id);
            const inputType = question.tipo === 'unica' ? 'radio' : 'checkbox';

            const div = document.createElement('div');
            div.className = `alternative-option p-3 ${isSelected ? 'selected' : ''}`;
            div.dataset.id = alternative.id;

            div.innerHTML = `
                <div class="d-flex align-items-center gap-3">
                    <input 
                        class="form-check-input flex-shrink-0" 
                        type="${inputType}" 
                        name="alternatives" 
                        id="alt-${alternative.id}"
                        value="${alternative.id}"
                        ${isSelected ? 'checked' : ''}
                    >
                    <label 
                        class="form-check-label flex-grow-1 mb-0 cursor-pointer" 
                        for="alt-${alternative.id}"
                    >
                        <span class="fw-bold me-2">${alternative.id.toUpperCase()}.</span>
                        ${this.escapeHtml(alternative.texto)}
                    </label>
                </div>
            `;

            // Event listener para seleção
            div.addEventListener('click', (e) => {
                if (state.isExamSubmitted) {
                    return;
                }

                if (e.target.tagName === 'INPUT') {
                    return;
                }

                this.examMode.selectAlternative(alternative.id);
                this.updateUI();
            });

            // Event listener para o input
            const input = div.querySelector('input');
            input.addEventListener('change', (e) => {
                if (state.isExamSubmitted) {
                    e.preventDefault();
                    input.checked = !input.checked;
                    return;
                }

                if (inputType === 'checkbox') {
                    this.examMode.selectAlternative(alternative.id, input.checked);
                } else {
                    this.examMode.selectAlternative(alternative.id);
                }
                this.updateUI();
            });

            container.appendChild(div);
        });
    }

    /**
     * Atualiza os botões
     * @param {Object} state - Estado atual
     */
    updateButtons(state) {
        // Mostrar botões do modo simulado
        this.elements.btnConfirmAnswer.classList.add('d-none');
        this.elements.btnPreviousQuestion.classList.remove('d-none');
        this.elements.btnMarkReview.classList.remove('d-none');
        
        // Se for a última questão, mostrar botão de entrega em vez de próxima
        const isLastQuestion = state.currentQuestionIndex === state.totalQuestions - 1;
        
        if (isLastQuestion) {
            this.elements.btnNextQuestion.classList.add('d-none');
            this.elements.btnSubmitExam.classList.remove('d-none');
        } else {
            this.elements.btnNextQuestion.classList.remove('d-none');
            this.elements.btnSubmitExam.classList.add('d-none');
        }
        
        // Botão anterior depende se não é a primeira
        this.elements.btnPreviousQuestion.disabled = state.currentQuestionIndex === 0;
        
        // Botão revisão
        this.elements.btnMarkReview.innerHTML = state.isMarked 
            ? '<i class="bi bi-flag-fill me-2"></i>Marcado'
            : '<i class="bi bi-flag me-2"></i>Revisão';
        this.elements.btnMarkReview.classList.toggle('btn-warning', state.isMarked);
    }

    /**
     * Handler para atualização do timer
     * @param {number} timeRemaining - Tempo restante em segundos
     */
    handleTimerUpdate(timeRemaining) {
        this.elements.timerDisplay.textContent = this.formatTime(timeRemaining);
        
        // Alerta visual quando tempo está acabando
        if (timeRemaining <= 60) {
            this.elements.quizTimer.classList.remove('alert-warning');
            this.elements.quizTimer.classList.add('alert-danger');
        }
    }

    /**
     * Handler para expiração do tempo
     */
    handleTimeExpired() {
        this.elements.timerDisplay.textContent = '00:00';
        alert('Tempo esgotado! O simulado será entregue automaticamente.');
    }

    /**
     * Handler para entrega do exame
     * @param {Object} result - Resultado do exame
     */
    handleExamSubmitted(result) {
        this.stopTimerDisplay();
        this.showResults(result);
    }

    /**
     * Handler para atualização do painel de navegação
     * @param {Object} navState - Estado do painel de navegação
     */
    handleNavigationPanelUpdate(navState) {
        // Será implementado quando criarmos o painel de navegação
        console.log('Navigation panel update:', navState);
    }

    /**
     * Formata o tempo
     * @param {number} seconds - Segundos
     * @returns {string} - Tempo formatado (MM:SS)
     */
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * Inicia a exibição do timer
     */
    startTimerDisplay() {
        // O timer é atualizado via callback do ExamMode
        // Não precisamos de um setInterval separado
    }

    /**
     * Para a exibição do timer
     */
    stopTimerDisplay() {
        // Timer já é parado pelo ExamMode
    }

    /**
     * Confirma a resposta atual (não usado no modo simulado)
     */
    confirmAnswer() {
        // No modo simulado, respostas são salvas automaticamente
    }

    /**
     * Avança para a próxima questão
     */
    nextQuestion() {
        const hasNext = this.examMode.nextQuestion();
        if (hasNext) {
            this.updateUI();
        } else {
            // Última questão já alcançada
            // Botão de entrega será mostrado pela updateButtons
        }
    }

    /**
     * Volta para a questão anterior
     */
    previousQuestion() {
        this.examMode.previousQuestion();
        this.updateUI();
    }

    /**
     * Entrega o simulado
     */
    submitExam() {
        const canSubmit = this.examMode.canSubmit();
        
        if (!canSubmit.canSubmit) {
            alert(canSubmit.reason);
            return;
        }

        const unanswered = this.examMode.getStatistics().unanswered;
        if (unanswered > 0) {
            if (!confirm(`Você possui ${unanswered} questão${unanswered > 1 ? 'ões' : ''} sem resposta.\n\nDeseja realmente entregar?`)) {
                return;
            }
        } else {
            if (!confirm('Deseja realmente entregar o simulado?')) {
                return;
            }
        }

        this.examMode.submitExam();
    }

    /**
     * Sai do modo simulado
     */
    quit() {
        if (confirm('Deseja realmente sair do simulado? Seu progresso será perdido.')) {
            this.stopTimerDisplay();
            this.examMode.quizEngine.reset();
            this.showHomeSection();
        }
    }

    /**
     * Mostra a seção inicial
     */
    showHomeSection() {
        this.elements.homeSection.classList.remove('d-none');
        this.elements.jsonUploadSection.classList.add('d-none');
        this.elements.quizSection.classList.add('d-none');
        this.elements.resultsSection.classList.add('d-none');
    }

    /**
     * Mostra os resultados
     * @param {Object} result - Resultado do exame
     */
    showResults(result) {
        // Esconder seção de quiz
        this.elements.quizSection.classList.add('d-none');

        // Mostrar seção de resultados
        this.elements.resultsSection.classList.remove('d-none');

        // Preencher dados
        this.elements.resultPercentage.textContent = result.percentage + '%';
        this.elements.resultCorrect.textContent = result.correctAnswers;
        this.elements.resultWrong.textContent = result.wrongAnswers;
        this.elements.resultUnanswered.textContent = result.unanswered;
        this.elements.resultTotal.textContent = result.totalQuestions;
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
     * Retorna as estatísticas atuais
     * @returns {Object} - Estatísticas
     */
    getStatistics() {
        return this.examMode ? this.examMode.getStatistics() : null;
    }
}