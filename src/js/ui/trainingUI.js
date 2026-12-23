// Training UI - AWS Certification Simulator
// Interface de usuário para modo treino

import { TrainingMode } from '../quiz/trainingMode.js';
import { QuizEngine } from '../quiz/quizEngine.js';

/**
 * Training UI - Gerencia a interface do modo treino
 */
export class TrainingUI {
    constructor(elements) {
        this.elements = elements;
        this.trainingMode = null;
        this.currentQuestions = null;
    }

    /**
     * Inicia o modo treino com questões
     * @param {Array} questions - Array de questões
     */
    start(questions) {
        this.currentQuestions = questions;

        // Criar Quiz Engine
        const quizEngine = new QuizEngine({
            mode: 'training',
            totalQuestions: questions.length
        });

        // Carregar questões
        quizEngine.loadQuestions(questions);

        // Criar Training Mode
        this.trainingMode = new TrainingMode(quizEngine);

        // Configurar callbacks
        this.trainingMode.setCallbacks({
            onAnswerConfirmed: this.handleAnswerConfirmed.bind(this),
            onExplanationShown: this.handleExplanationShown.bind(this),
            onQuestionCompleted: this.handleQuestionCompleted.bind(this)
        });

        // Iniciar
        this.trainingMode.start();

        // Mostrar seção de quiz
        this.showQuizSection();
        this.updateUI();
    }

    /**
     * Mostra a seção de quiz
     */
    showQuizSection() {
        this.elements.homeSection.classList.add('d-none');
        this.elements.jsonUploadSection.classList.add('d-none');
        this.elements.supabaseSection.classList.add('d-none');
        this.elements.dashboardSection.classList.add('d-none');
        this.elements.adminUsersSection.classList.add('d-none');
        this.elements.quizSection.classList.remove('d-none');
        this.elements.resultsSection.classList.add('d-none');
        this.elements.examNavigationPanel.classList.add('d-none');
        document.body.classList.add('quiz-active');
    }

    /**
     * Atualiza a interface
     */
    updateUI() {
        const state = this.trainingMode.getState();
        const currentQuestion = state.currentQuestion;

        if (!currentQuestion) {
            return;
        }

        // Atualizar badges
        this.elements.quizModeBadge.textContent = 'TREINO';
        this.elements.quizProgressBadge.textContent = 
            `${state.progress.answered + 1}/${state.progress.total}`;
        this.elements.questionIndexLabel.textContent = String(state.progress.answered + 1).padStart(2, '0');

        // Esconder timer (não usado no modo treino)
        this.elements.quizTimer.classList.add('d-none');

        // Atualizar texto da questão
        this.elements.questionText.textContent = currentQuestion.enunciado;
        this.elements.questionTypeLabel.textContent = currentQuestion.tipo === 'unica'
            ? 'RESPOSTA ÚNICA'
            : 'MÚLTIPLAS RESPOSTAS';

        // Renderizar alternativas
        this.renderAlternatives(currentQuestion, state);

        // Atualizar botões
        this.updateButtons(state);

        // Esconder explicação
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
                if (state.isAnswerConfirmed || div.classList.contains('disabled')) {
                    return; // Não permite mudar após confirmação ou se desabilitado
                }

                // Evitar trigger duplo se clicou no input
                if (e.target.tagName === 'INPUT') {
                    return;
                }

                this.trainingMode.selectAlternative(alternative.id);
                this.updateUI();
            });

            // Event listener para o input
            const input = div.querySelector('input');
            input.addEventListener('change', (e) => {
                if (state.isAnswerConfirmed) {
                    e.preventDefault();
                    input.checked = !input.checked; // Reverter mudança
                    return;
                }

                // Usar o valor atual do input para checkbox
                if (inputType === 'checkbox') {
                    this.trainingMode.selectAlternative(alternative.id, input.checked);
                } else {
                    // Radio: apenas selecionar
                    this.trainingMode.selectAlternative(alternative.id);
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
        // Mostrar botões do modo treino
        this.elements.btnConfirmAnswer.classList.remove('d-none');
        this.elements.btnPreviousQuestion.classList.remove('d-none');
        this.elements.btnNextQuestion.classList.remove('d-none');
        this.elements.btnMarkReview.classList.add('d-none');
        this.elements.btnSubmitExam.classList.add('d-none');
        
        this.elements.btnConfirmAnswer.disabled = !state.canConfirm;
        this.elements.btnNextQuestion.disabled = !state.canNext;
        this.elements.btnPreviousQuestion.disabled = !state.canPrevious;
    }

    /**
     * Handler para confirmação de resposta
     * @param {Object} result - Resultado da resposta
     */
    handleAnswerConfirmed(result) {
        // Atualizar UI para mostrar resultado
        const state = this.trainingMode.getState();
        const currentQuestion = state.currentQuestion;

        // Marcar alternativas como corretas/incorretas
        const alternatives = this.elements.alternativesContainer.querySelectorAll('.alternative-option');
        alternatives.forEach(alt => {
            const altId = alt.dataset.id;
            const isCorrect = result.correctAnswers.includes(altId);
            const isSelected = result.userAnswers.includes(altId);

            if (isCorrect) {
                alt.classList.add('correct');
            } else if (isSelected && !isCorrect) {
                alt.classList.add('incorrect');
            }

            // Desabilitar inputs e adicionar classe disabled
            const input = alt.querySelector('input');
            input.disabled = true;
            alt.classList.add('disabled');
        });

        // Mostrar explicação
        this.elements.explanationText.textContent = result.explanation;
        this.elements.explanationCard.classList.remove('d-none');

        // Atualizar botões
        this.elements.btnConfirmAnswer.disabled = true;
        this.elements.btnNextQuestion.disabled = false;
        this.elements.btnNextQuestion.innerHTML = 'Próxima<i class="bi bi-arrow-right ms-2"></i>';
    }

    /**
     * Handler para explicação mostrada
     */
    handleExplanationShown() {
        // Pode ser usado para animações ou tracking
    }

    /**
     * Handler para questão completada
     * @param {Object} result - Resultado do quiz
     */
    handleQuestionCompleted(result) {
        this.showResults(result);
    }

    /**
     * Mostra os resultados
     * @param {Object} result - Resultado do quiz
     */
    showResults(result) {
        // Esconder seção de quiz
        this.elements.quizSection.classList.add('d-none');
        document.body.classList.remove('quiz-active');

        // Mostrar seção de resultados
        this.elements.resultsSection.classList.remove('d-none');

        // Preencher dados
        this.elements.resultTitle.textContent = 'Resultado do Treino';
        this.elements.resultPercentage.textContent = result.percentage + '%';
        this.elements.resultCorrect.textContent = result.correctAnswers;
        this.elements.resultWrong.textContent = result.wrongAnswers;
        this.elements.resultUnanswered.textContent = result.unanswered;
        this.elements.resultTotal.textContent = result.totalQuestions;
        this.elements.answerReviewContainer.replaceChildren();
        this.elements.answerReviewContainer.classList.add('d-none');
        this.elements.btnReviewAnswers.setAttribute('aria-expanded', 'false');
        this.elements.btnReviewAnswers.innerHTML = '<i class="bi bi-eye me-2"></i>Revisar Respostas';
    }

    /**
     * Confirma a resposta atual
     */
    confirmAnswer() {
        this.trainingMode.confirmAnswer();
    }

    /**
     * Avança para a próxima questão
     */
    nextQuestion() {
        const hasNext = this.trainingMode.nextQuestion();
        if (hasNext) {
            this.updateUI();
        }
    }

    /**
     * Volta para a questão anterior
     */
    previousQuestion() {
        this.trainingMode.previousQuestion();
        this.updateUI();
    }

    /**
     * Sai do modo treino
     */
    quit() {
        if (confirm('Deseja realmente sair do modo treino? Seu progresso será perdido.')) {
            this.trainingMode.quizEngine.reset();
            this.showHomeSection();
        }
    }

    /**
     * Mostra a seção inicial
     */
    showHomeSection() {
        this.elements.homeSection.classList.remove('d-none');
        this.elements.jsonUploadSection.classList.add('d-none');
        this.elements.supabaseSection.classList.add('d-none');
        this.elements.dashboardSection.classList.add('d-none');
        this.elements.adminUsersSection.classList.add('d-none');
        this.elements.quizSection.classList.add('d-none');
        this.elements.resultsSection.classList.add('d-none');
        document.body.classList.remove('quiz-active');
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
        return this.trainingMode ? this.trainingMode.getStatistics() : null;
    }
}