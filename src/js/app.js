// Main Application Entry Point
// AWS Certification Simulator

import '../css/main.css';
import { JsonUploadHandler } from './ui/jsonUpload.js';
import { TrainingUI } from './ui/trainingUI.js';
import { ExamUI } from './ui/examUI.js';

// Application State
const AppState = {
    currentSection: 'home-section',
    jsonQuestions: null,
    quizMode: null, // 'training' or 'exam'
    currentQuestionIndex: 0,
    userAnswers: {},
    quizResults: null,
    jsonUploadHandler: null,
    trainingUI: null,
    examUI: null
};

// DOM Elements
const elements = {
    // Sections
    homeSection: document.getElementById('home-section'),
    jsonUploadSection: document.getElementById('json-upload-section'),
    quizSection: document.getElementById('quiz-section'),
    resultsSection: document.getElementById('results-section'),
    
    // Navigation Buttons
    btnUploadJson: document.getElementById('btn-upload-json'),
    btnSupabase: document.getElementById('btn-supabase'),
    btnBackHome: document.getElementById('btn-back-home'),
    btnQuitQuiz: document.getElementById('btn-quit-quiz'),
    btnBackHomeResults: document.getElementById('btn-back-home-results'),
    
    // JSON Upload
    jsonFileInput: document.getElementById('json-file-input'),
    btnValidateJson: document.getElementById('btn-validate-json'),
    btnCopyJsonModel: document.getElementById('btn-copy-json-model'),
    validationResults: document.getElementById('validation-results'),
    
    // Quiz
    quizModeBadge: document.getElementById('quiz-mode-badge'),
    quizProgressBadge: document.getElementById('quiz-progress-badge'),
    quizTimer: document.getElementById('quiz-timer'),
    timerDisplay: document.getElementById('timer-display'),
    questionText: document.getElementById('question-text'),
    alternativesContainer: document.getElementById('alternatives-container'),
    btnConfirmAnswer: document.getElementById('btn-confirm-answer'),
    btnPreviousQuestion: document.getElementById('btn-previous-question'),
    btnNextQuestion: document.getElementById('btn-next-question'),
    btnMarkReview: document.getElementById('btn-mark-review'),
    btnSubmitExam: document.getElementById('btn-submit-exam'),
    explanationCard: document.getElementById('explanation-card'),
    explanationText: document.getElementById('explanation-text'),
    
    // Results
    resultPercentage: document.getElementById('result-percentage'),
    resultCorrect: document.getElementById('result-correct'),
    resultWrong: document.getElementById('result-wrong'),
    resultUnanswered: document.getElementById('result-unanswered'),
    resultTotal: document.getElementById('result-total'),
    btnReviewAnswers: document.getElementById('btn-review-answers'),
    
    // Offcanvas
    btnGoogleLogin: document.getElementById('btn-google-login'),
    btnDashboard: document.getElementById('btn-dashboard'),
    btnLogout: document.getElementById('btn-logout'),
    profileLoggedOut: document.getElementById('profile-logged-out'),
    profileLoggedIn: document.getElementById('profile-logged-in'),
    userName: document.getElementById('user-name'),
    userEmail: document.getElementById('user-email')
};

// Section Navigation
function showSection(sectionId) {
    // Hide all sections
    elements.homeSection.classList.add('d-none');
    elements.jsonUploadSection.classList.add('d-none');
    elements.quizSection.classList.add('d-none');
    elements.resultsSection.classList.add('d-none');
    
    // Show target section
    document.getElementById(sectionId).classList.remove('d-none');
    AppState.currentSection = sectionId;
}

// Event Listeners Setup
function setupEventListeners() {
    // Navigation
    elements.btnUploadJson.addEventListener('click', () => showSection('json-upload-section'));
    elements.btnBackHome.addEventListener('click', () => showSection('home-section'));
    elements.btnQuitQuiz.addEventListener('click', () => {
        if (AppState.trainingUI) {
            AppState.trainingUI.quit();
        } else if (AppState.examUI) {
            AppState.examUI.quit();
        } else {
            if (confirm('Deseja realmente sair do simulado? Seu progresso será perdido.')) {
                showSection('home-section');
            }
        }
    });
    elements.btnBackHomeResults.addEventListener('click', () => showSection('home-section'));
    
    // JSON Upload
    elements.jsonFileInput.addEventListener('change', (e) => handleFileSelect(e));
    elements.btnValidateJson.addEventListener('click', () => validateAndLoadJson());
    elements.btnCopyJsonModel.addEventListener('click', copyJsonModel);
    
    // Supabase (placeholder for now)
    elements.btnSupabase.addEventListener('click', () => {
        alert('Funcionalidade de banco de questões será implementada na FASE 7-9');
    });
    
    // Quiz Buttons
    elements.btnConfirmAnswer.addEventListener('click', () => {
        if (AppState.trainingUI) {
            AppState.trainingUI.confirmAnswer();
        }
    });
    
    elements.btnNextQuestion.addEventListener('click', () => {
        if (AppState.trainingUI) {
            AppState.trainingUI.nextQuestion();
        } else if (AppState.examUI) {
            AppState.examUI.nextQuestion();
        }
    });

    elements.btnPreviousQuestion.addEventListener('click', () => {
        if (AppState.trainingUI) {
            AppState.trainingUI.previousQuestion();
        } else if (AppState.examUI) {
            AppState.examUI.previousQuestion();
        }
    });

    elements.btnMarkReview.addEventListener('click', () => {
        if (AppState.examUI) {
            AppState.examMode.markForReview();
        }
    });

    elements.btnSubmitExam.addEventListener('click', () => {
        if (AppState.examUI) {
            AppState.examUI.submitExam();
        }
    });
    
    // Results Buttons (placeholders)
    elements.btnReviewAnswers.addEventListener('click', () => {
        console.log('Review answers - to be implemented in FASE 5');
    });
    
    // Auth Buttons (placeholders)
    elements.btnGoogleLogin.addEventListener('click', () => {
        console.log('Google login - to be implemented in FASE 10');
    });
    
    elements.btnLogout.addEventListener('click', () => {
        console.log('Logout - to be implemented in FASE 10');
    });
    
    elements.btnDashboard.addEventListener('click', () => {
        console.log('Dashboard - to be implemented in FASE 12');
    });
}

// JSON File Handling
function handleFileSelect(event) {
    if (AppState.jsonUploadHandler) {
        AppState.jsonUploadHandler.handleFileSelect(event);
    }
}

function copyJsonModel() {
    const jsonModel = `{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "nomeSimulado": "AWS Certified AI Practitioner (AIF-C01)",
  "descricao": "Descrição do simulado.",
  "tags": ["AWS", "AI Practitioner", "AIF-C01"],
  "questoes": [
    {
      "id": 1,
      "enunciado": "Texto da questão.",
      "tipo": "unica",
      "alternativas": [
        {"id": "a", "texto": "Alternativa A"},
        {"id": "b", "texto": "Alternativa B"},
        {"id": "c", "texto": "Alternativa C"},
        {"id": "d", "texto": "Alternativa D"}
      ],
      "respostasCorretas": ["b"],
      "explicacao": "Explicação da resposta."
    }
  ]
}`;
    
    navigator.clipboard.writeText(jsonModel).then(() => {
        const originalText = elements.btnCopyJsonModel.innerHTML;
        elements.btnCopyJsonModel.innerHTML = '<i class="bi bi-check me-1"></i>Copiado!';
        setTimeout(() => {
            elements.btnCopyJsonModel.innerHTML = originalText;
        }, 2000);
    }).catch(err => {
        console.error('Erro ao copiar:', err);
        alert('Erro ao copiar o modelo. Tente novamente.');
    });
}

function validateAndLoadJson() {
    if (AppState.jsonUploadHandler) {
        AppState.jsonUploadHandler.validateAndLoad();
    }
}

// Quiz Start (placeholder - to be implemented in FASE 3-5)
window.startQuiz = function(mode, questions) {
    console.log('Starting quiz in', mode, 'mode with', questions.length, 'questions');
    console.log('Full quiz implementation will be in FASE 3-5');
    alert('Funcionalidade de quiz será implementada nas FASES 3-5');
};

// Quiz Start from JSON (uses the globally stored JSON data)
window.startQuizFromJson = function(mode) {
    if (!window.currentJsonData) {
        alert('Nenhum dado JSON carregado. Por favor, valide um arquivo primeiro.');
        return;
    }
    
    const questions = window.currentJsonData.questoes;
    
    if (mode === 'training') {
        // Iniciar modo treino
        if (!AppState.trainingUI) {
            AppState.trainingUI = new TrainingUI(elements);
        }
        AppState.trainingUI.start(questions);
    } else if (mode === 'exam') {
        // Iniciar modo simulado
        // Para JSON, usamos um tempo padrão ou calculado
        // Vamos usar 90 minutos (5400 segundos) como padrão para JSON
        const timeLimit = 5400; // 90 minutos
        
        if (!AppState.examUI) {
            AppState.examUI = new ExamUI(elements);
        }
        AppState.examUI.start(questions, timeLimit);
    }
};

// Initialize Application
function initApp() {
    console.log('AWS Certification Simulator - FASE 2 JSON Upload');
    console.log('Application initialized');
    
    // Initialize JSON Upload Handler
    AppState.jsonUploadHandler = new JsonUploadHandler(elements);
    
    setupEventListeners();
    
    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.body.classList.add('reduced-motion');
    }
}

// Start the application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}