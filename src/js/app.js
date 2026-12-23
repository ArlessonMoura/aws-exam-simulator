// Main Application Entry Point
// AWS Certification Simulator

import { JsonUploadHandler } from './ui/jsonUpload.js';
import { TrainingUI } from './ui/trainingUI.js';
import { ExamUI } from './ui/examUI.js';
import { renderAnswerReview } from './ui/answerReviewUI.js';
import { isSupabaseConfigured, testSupabaseConnection } from './repositories/supabaseClient.js';
import { authService } from './auth/authService.js';
import { DashboardUI } from './ui/dashboardUI.js';
import { saveExamResult } from './repositories/resultRepository.js';
import { saveQuestionAnswer } from './repositories/examRepository.js';
import { AdminUsersUI } from './ui/adminUsersUI.js';
import { getAllResources } from './config/awsResources.js';

const MASTER_ADMIN_EMAIL = 'arlessonmss@gmail.com';

// Application State
const AppState = {
    currentSection: 'home-section',
    jsonQuestions: null,
    quizMode: null, // 'training' or 'exam'
    activeQuizConfig: null,
    supabaseFlow: null,
    supabaseInitialization: null,
    dashboardUI: null,
    adminUsersUI: null,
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
    supabaseSection: document.getElementById('supabase-section'),
    quizSection: document.getElementById('quiz-section'),
    resultsSection: document.getElementById('results-section'),
    dashboardSection: document.getElementById('dashboard-section'),
    adminUsersSection: document.getElementById('admin-users-section'),
    dashboardContent: document.getElementById('dashboard-content'),
    dashboardStatus: document.getElementById('dashboard-status'),
    adminUsersStatus: document.getElementById('admin-users-status'),
    
    // Navigation Buttons
    btnUploadJson: document.getElementById('btn-upload-json'),
    btnSupabase: document.getElementById('btn-supabase'),
    btnBackHome: document.getElementById('btn-back-home'),
    btnBackHomeSupabase: document.getElementById('btn-back-home-supabase'),
    btnBackToCertifications: document.getElementById('btn-back-to-certifications'),
    btnQuitQuiz: document.getElementById('btn-quit-quiz'),
    btnBackHomeResults: document.getElementById('btn-back-home-results'),
    btnBackHomeDashboard: document.getElementById('btn-back-home-dashboard'),
    btnBackHomeAdmin: document.getElementById('btn-back-home-admin'),
    
    // JSON Upload
    jsonFileInput: document.getElementById('json-file-input'),
    btnValidateJson: document.getElementById('btn-validate-json'),
    btnCopyJsonModel: document.getElementById('btn-copy-json-model'),
    validationResults: document.getElementById('validation-results'),
    supabaseStatus: document.getElementById('supabase-status'),
    supabaseCertifications: document.getElementById('supabase-certifications'),
    supabaseDomainPanel: document.getElementById('supabase-domain-panel'),
    supabaseQuestionCount: document.getElementById('supabase-question-count'),
    supabaseQuestionHint: document.getElementById('supabase-question-hint'),
    supabaseCertificateStep: document.getElementById('supabase-certificate-step'),
    supabaseConfigureStep: document.getElementById('supabase-configure-step'),
    selectedCertificationTitle: document.getElementById('selected-certification-title'),
    selectedCertificationCode: document.getElementById('selected-certification-code'),
    selectedModeLabel: document.getElementById('selected-mode-label'),
    btnStartSupabaseQuiz: document.getElementById('btn-start-supabase-quiz'),
    
    // Quiz
    quizModeBadge: document.getElementById('quiz-mode-badge'),
    quizProgressBadge: document.getElementById('quiz-progress-badge'),
    questionIndexLabel: document.getElementById('question-index-label'),
    questionTypeLabel: document.getElementById('question-type-label'),
    quizTimer: document.getElementById('quiz-timer'),
    timerDisplay: document.getElementById('timer-display'),
    examNavigationPanel: document.getElementById('exam-navigation-panel'),
    examQuestionNavigation: document.getElementById('exam-question-navigation'),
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
    resultTitle: document.getElementById('result-title'),
    btnReviewAnswers: document.getElementById('btn-review-answers'),
    answerReviewContainer: document.getElementById('answer-review-container'),
    
    // Offcanvas
    btnGoogleLogin: document.getElementById('btn-google-login'),
    btnDashboard: document.getElementById('btn-dashboard'),
    btnAdminUsers: document.getElementById('btn-admin-users'),
    btnLogout: document.getElementById('btn-logout'),
    profileLoggedOut: document.getElementById('profile-logged-out'),
    profileLoggedIn: document.getElementById('profile-logged-in'),
    userName: document.getElementById('user-name'),
    userEmail: document.getElementById('user-email'),
    userAvatar: document.getElementById('user-avatar'),
    userAvatarFallback: document.getElementById('user-avatar-fallback'),
    accountAvatar: document.getElementById('account-avatar'),
    accountAvatarFallback: document.getElementById('account-avatar-fallback'),
    awsResourcesContent: document.getElementById('aws-resources-content'),
    authStatus: document.getElementById('auth-status'),
    saveResultStatus: document.getElementById('save-result-status')
};

// Section Navigation
function showSection(sectionId) {
    [
        elements.homeSection,
        elements.jsonUploadSection,
        elements.supabaseSection,
        elements.quizSection,
        elements.resultsSection,
        elements.dashboardSection,
        elements.adminUsersSection
    ].forEach(section => section.classList.add('d-none'));
    
    // Show target section
    document.getElementById(sectionId).classList.remove('d-none');
    AppState.currentSection = sectionId;
    document.body.classList.toggle('quiz-active', sectionId === 'quiz-section');
}

// Event Listeners Setup
function setupEventListeners() {
    // Navigation
    elements.btnUploadJson.addEventListener('click', () => showSection('json-upload-section'));
    elements.btnBackHome.addEventListener('click', () => showSection('home-section'));
    elements.btnBackHomeSupabase.addEventListener('click', () => showSection('home-section'));
    elements.btnBackToCertifications.addEventListener('click', () => {
        elements.supabaseConfigureStep.classList.add('d-none');
        elements.supabaseCertificateStep.classList.remove('d-none');
        document.querySelectorAll('.study-progress .step-dot').forEach((dot, index) => {
            dot.classList.toggle('step-dot-active', index === 0);
        });
    });
    elements.btnQuitQuiz.addEventListener('click', () => {
        if (AppState.quizMode === 'training' && AppState.trainingUI) {
            AppState.trainingUI.quit();
        } else if (AppState.quizMode === 'exam' && AppState.examUI) {
            AppState.examUI.quit();
        } else {
            if (confirm('Deseja realmente sair do simulado? Seu progresso será perdido.')) {
                showSection('home-section');
            }
        }
    });
    elements.btnBackHomeResults.addEventListener('click', () => showSection('home-section'));
    elements.btnBackHomeDashboard.addEventListener('click', () => showSection('home-section'));
    elements.btnBackHomeAdmin.addEventListener('click', () => showSection('home-section'));
    
    // JSON Upload
    elements.jsonFileInput.addEventListener('change', (e) => handleFileSelect(e));
    elements.btnValidateJson.addEventListener('click', () => validateAndLoadJson());
    elements.btnCopyJsonModel.addEventListener('click', copyJsonModel);
    
    elements.btnSupabase.addEventListener('click', () => openSupabaseQuestionBank());
    elements.btnStartSupabaseQuiz.addEventListener('click', () => startSupabaseQuiz());
    
    // Quiz Buttons
    elements.btnConfirmAnswer.addEventListener('click', () => {
        if (AppState.quizMode === 'training' && AppState.trainingUI) {
            AppState.trainingUI.confirmAnswer();
        }
    });
    
    elements.btnNextQuestion.addEventListener('click', () => {
        if (AppState.quizMode === 'training' && AppState.trainingUI) {
            AppState.trainingUI.nextQuestion();
        } else if (AppState.quizMode === 'exam' && AppState.examUI) {
            AppState.examUI.nextQuestion();
        }
    });

    elements.btnPreviousQuestion.addEventListener('click', () => {
        if (AppState.quizMode === 'training' && AppState.trainingUI) {
            AppState.trainingUI.previousQuestion();
        } else if (AppState.quizMode === 'exam' && AppState.examUI) {
            AppState.examUI.previousQuestion();
        }
    });

    elements.btnMarkReview.addEventListener('click', () => {
        if (AppState.quizMode === 'exam' && AppState.examUI) {
            AppState.examUI.toggleReview();
        }
    });

    elements.btnSubmitExam.addEventListener('click', () => {
        if (AppState.quizMode === 'exam' && AppState.examUI) {
            AppState.examUI.submitExam();
        }
    });
    
    // Results Buttons
    elements.btnReviewAnswers.addEventListener('click', () => {
        const engine = AppState.quizMode === 'exam'
            ? AppState.examUI?.examMode?.quizEngine
            : AppState.trainingUI?.trainingMode?.quizEngine;
        const result = engine?.getResult();

        if (!result || !engine.isFinished) {
            return;
        }

        if (!elements.answerReviewContainer.classList.contains('d-none')) {
            elements.answerReviewContainer.classList.add('d-none');
            elements.btnReviewAnswers.setAttribute('aria-expanded', 'false');
            elements.btnReviewAnswers.innerHTML = '<i class="bi bi-eye me-2"></i>Revisar Respostas';
            return;
        }

        renderAnswerReview(elements.answerReviewContainer, result.questionResults);
        elements.answerReviewContainer.classList.remove('d-none');
        elements.btnReviewAnswers.setAttribute('aria-expanded', 'true');
        elements.btnReviewAnswers.innerHTML = '<i class="bi bi-eye-slash me-2"></i>Ocultar Revisão';
    });
    
    elements.btnGoogleLogin.addEventListener('click', signInWithGoogle);
    elements.btnLogout.addEventListener('click', signOut);
    elements.btnDashboard.addEventListener('click', openDashboard);
    elements.btnAdminUsers.addEventListener('click', openAdminUsers);
}

function showAuthStatus(message, variant = 'info') {
    elements.authStatus.textContent = message;
    elements.authStatus.className = `alert alert-${variant} py-2 small`;
    elements.authStatus.classList.remove('d-none');
}

function renderAuthState(user = authService.getCurrentUser()) {
    const isAuthenticated = Boolean(user);
    const isMasterAdmin = user?.email?.trim().toLowerCase() === MASTER_ADMIN_EMAIL;
    elements.profileLoggedOut.classList.toggle('d-none', isAuthenticated);
    elements.profileLoggedIn.classList.toggle('d-none', !isAuthenticated);
    elements.btnAdminUsers.classList.toggle('d-none', !isMasterAdmin);
    const avatarUrl = isAuthenticated ? authService.getUserAvatar() : null;
    renderAvatar(elements.userAvatar, elements.userAvatarFallback, avatarUrl);
    renderAvatar(elements.accountAvatar, elements.accountAvatarFallback, avatarUrl);

    if (isAuthenticated) {
        elements.userName.textContent = authService.getUserName() || 'Usuário';
        elements.userEmail.textContent = authService.getUserEmail() || '';
    }
}

function renderAvatar(image, fallback, avatarUrl) {
    image.classList.add('d-none');
    fallback.classList.remove('d-none');
    image.removeAttribute('src');
    image.onerror = null;
    image.onload = null;

    if (!avatarUrl) return;

    image.onerror = () => {
        image.classList.add('d-none');
        fallback.classList.remove('d-none');
    };
    image.onload = () => {
        image.classList.remove('d-none');
        fallback.classList.add('d-none');
    };
    image.src = avatarUrl;
}

function renderAWSResources(certificationCode = null) {
    const container = elements.awsResourcesContent;
    if (!container) return;

    container.replaceChildren();

    getAllResources(certificationCode).forEach(category => {
        const categoryElement = document.createElement('details');
        categoryElement.className = 'aws-resource-category rounded border border-secondary px-3 py-2';

        const summary = document.createElement('summary');
        summary.className = 'text-light fw-semibold';

        const icon = document.createElement('i');
        icon.classList.add('bi', category.icon || 'bi-award', 'me-2', 'text-info');
        icon.setAttribute('aria-hidden', 'true');

        const categoryName = document.createElement('span');
        categoryName.textContent = category.name;
        summary.append(icon, categoryName);
        categoryElement.appendChild(summary);

        const resourceList = document.createElement('ul');
        resourceList.className = 'list-unstyled mt-2 mb-0 ps-4';

        category.resources.forEach(resource => {
            const listItem = document.createElement('li');
            const link = document.createElement('a');
            link.href = resource.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.className = 'link-light link-underline-opacity-0 link-underline-opacity-75-hover small d-block py-1';
            link.textContent = resource.name;
            link.title = resource.description;
            listItem.appendChild(link);
            resourceList.appendChild(listItem);
        });

        categoryElement.appendChild(resourceList);
        container.appendChild(categoryElement);
    });
}

async function signInWithGoogle() {
    if (!isSupabaseConfigured()) {
        showAuthStatus('Configure o Supabase no arquivo .env antes de entrar.', 'warning');
        return;
    }

    elements.btnGoogleLogin.disabled = true;
    try {
        const result = await authService.signInWithGoogle();
        if (!result.success) {
            showAuthStatus(`Não foi possível iniciar o login: ${result.error}`, 'danger');
        }
    } catch (error) {
        console.error('Falha ao iniciar login com Google:', error);
        showAuthStatus(`Não foi possível iniciar o login: ${error.message}`, 'danger');
    } finally {
        elements.btnGoogleLogin.disabled = false;
    }
}

async function signOut() {
    elements.btnLogout.disabled = true;
    try {
        const result = await authService.signOut();
        if (!result.success) {
            showAuthStatus(`Não foi possível sair: ${result.error}`, 'danger');
            return;
        }
        showAuthStatus('Você saiu da sua conta.', 'success');
    } catch (error) {
        console.error('Falha ao sair da conta:', error);
        showAuthStatus(`Não foi possível sair: ${error.message}`, 'danger');
    } finally {
        elements.btnLogout.disabled = false;
    }
}

async function openDashboard() {
    showSection('dashboard-section');
    elements.dashboardContent.replaceChildren();

    const offcanvasElement = document.getElementById('offcanvasNavbar');
    window.bootstrap?.Offcanvas.getInstance(offcanvasElement)?.hide();

    if (!authService.isAuthenticated()) {
        elements.dashboardStatus.textContent = 'Entre na sua conta para consultar seu histórico.';
        elements.dashboardStatus.className = 'alert alert-info';
        return;
    }

    elements.dashboardStatus.textContent = 'Carregando seu histórico...';
    elements.dashboardStatus.className = 'alert alert-info';
    try {
        AppState.dashboardUI = new DashboardUI('dashboard-content');
        await AppState.dashboardUI.initialize();
        elements.dashboardStatus.classList.add('d-none');
    } catch (error) {
        console.error('Falha ao carregar o dashboard:', error);
        elements.dashboardStatus.textContent = `Não foi possível carregar o dashboard: ${error.message}`;
        elements.dashboardStatus.className = 'alert alert-danger';
    }
}

async function openAdminUsers() {
    showSection('admin-users-section');
    const offcanvasElement = document.getElementById('offcanvasNavbar');
    window.bootstrap?.Offcanvas.getInstance(offcanvasElement)?.hide();

    const user = authService.getCurrentUser();
    if (user?.email?.trim().toLowerCase() !== MASTER_ADMIN_EMAIL) {
        elements.adminUsersStatus.textContent = 'Acesso restrito à conta administradora.';
        elements.adminUsersStatus.className = 'alert alert-danger';
        return;
    }

    if (!AppState.adminUsersUI) {
        AppState.adminUsersUI = new AdminUsersUI();
    }

    try {
        await AppState.adminUsersUI.initialize();
    } catch (error) {
        console.error('Falha ao carregar os perfis administrativos:', error);
    }
}

async function persistSupabaseExamResult(result) {
    const config = AppState.activeQuizConfig;
    if (!config || config.mode !== 'exam') return;
    const quizEngine = AppState.examUI?.examMode?.quizEngine;

    const user = authService.getCurrentUser();
    if (!user) {
        elements.saveResultStatus.textContent =
            'Entre na sua conta para salvar esta tentativa no seu histórico.';
        elements.saveResultStatus.className = 'alert alert-info mt-3';
        return;
    }

    elements.saveResultStatus.textContent = 'Salvando seu resultado...';
    elements.saveResultStatus.className = 'alert alert-info mt-3';
    let savedAttemptId = null;
    try {
        const saved = await saveExamResult({
            certificationId: config.certificationId,
            mode: 'exam',
            totalQuestions: result.totalQuestions,
            correctAnswers: result.correctAnswers,
            score: result.percentage,
            timeElapsedSeconds: result.duration,
            timeLimitSeconds: config.timeLimit,
            domainPerformance: result.getDomainPerformance()
        });
        if (!saved.success) {
            throw new Error(saved.error || 'Não foi possível salvar o resultado.');
        }
        savedAttemptId = saved.examAttemptId;

        await Promise.all(result.questionResults.map(questionResult =>
            saveQuestionAnswer({
                examAttemptId: savedAttemptId,
                questionId: questionResult.question.id,
                selectedOptions: questionResult.userAnswers,
                isCorrect: questionResult.isCorrect,
                isMarkedForReview: quizEngine?.isMarkedForReview(questionResult.question.id) || false
            })
        ));

        elements.saveResultStatus.textContent = 'Resultado e respostas salvos no seu histórico.';
        elements.saveResultStatus.className = 'alert alert-success mt-3';
    } catch (error) {
        console.error('Falha ao salvar resultado do simulado:', error);
        elements.saveResultStatus.textContent = savedAttemptId
            ? `O resumo do resultado foi salvo, mas não foi possível salvar todas as respostas: ${error.message}`
            : `Não foi possível salvar o resultado: ${error.message}`;
        elements.saveResultStatus.className = 'alert alert-danger mt-3';
    }
}

function showSupabaseStatus(message, variant = 'info') {
    elements.supabaseStatus.textContent = message;
    elements.supabaseStatus.className = `alert alert-${variant}`;
    elements.supabaseStatus.classList.remove('d-none');
}

async function openSupabaseQuestionBank() {
    showSection('supabase-section');
    if (AppState.supabaseFlow || AppState.supabaseInitialization) return;

    if (!isSupabaseConfigured()) {
        showSupabaseStatus(
            'Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env e reinicie o servidor.',
            'warning'
        );
        return;
    }

    showSupabaseStatus('Conectando ao Supabase...', 'info');
    AppState.supabaseInitialization = (async () => {
        const connection = await testSupabaseConnection();
        if (!connection.success) {
            throw new Error(connection.error || 'Não foi possível conectar ao Supabase.');
        }

        const { SupabaseFlow } = await import('./ui/supabaseFlow.js');
        const flow = new SupabaseFlow('supabase-certifications', 'supabase-domains');
        flow.onSelectionChange(certification => {
            renderAWSResources(certification.code);
            const isExam = certification.mode === 'exam';
            elements.supabaseCertificateStep.classList.add('d-none');
            elements.supabaseConfigureStep.classList.remove('d-none');
            document.querySelectorAll('.study-progress .step-dot').forEach((dot, index) => {
                dot.classList.toggle('step-dot-active', index === 1);
            });
            elements.selectedCertificationTitle.textContent = certification.name;
            elements.selectedCertificationCode.textContent = certification.code;
            elements.selectedModeLabel.textContent = isExam ? 'Simulado' : 'Treino';
            elements.supabaseDomainPanel.classList.toggle('d-none', isExam);
            elements.supabaseQuestionCount.disabled = isExam;
            elements.supabaseQuestionCount.max = String(certification.total_questions);
            elements.supabaseQuestionCount.value = isExam
                ? String(certification.total_questions)
                : String(Math.min(10, certification.total_questions));
            elements.supabaseQuestionHint.textContent = isExam
                ? `O simulado usa ${certification.total_questions} questões e só inicia quando o banco tiver essa quantidade.`
                : 'No treino, escolha a quantidade de questões. Se houver menos questões disponíveis, serão usadas as disponíveis.';
            elements.btnStartSupabaseQuiz.disabled = false;
        });
        flow.onStartQuiz((questions, config) => {
            AppState.quizMode = config.mode;
            AppState.activeQuizConfig = config;
            AppState.currentSection = 'quiz-section';
            elements.saveResultStatus.classList.add('d-none');
            elements.saveResultStatus.textContent = '';
            if (config.mode === 'training') {
                AppState.trainingUI = new TrainingUI(elements);
                AppState.trainingUI.start(questions);
            } else {
                AppState.examUI = new ExamUI(elements);
                AppState.examUI.start(questions, config.timeLimit, {
                    onSubmitted: persistSupabaseExamResult
                });
            }
        });
        await flow.initialize();
        AppState.supabaseFlow = flow;
        showSupabaseStatus('Conectado. Selecione uma certificação para continuar.', 'success');
    })();

    try {
        await AppState.supabaseInitialization;
    } catch (error) {
        console.error('Falha ao inicializar o banco Supabase:', error);
        showSupabaseStatus(
            `Não foi possível carregar o banco: ${error.message}`,
            'danger'
        );
    } finally {
        AppState.supabaseInitialization = null;
    }
}

async function startSupabaseQuiz() {
    if (!AppState.supabaseFlow) return;

    const questionCount = Number(elements.supabaseQuestionCount.value);
    if (AppState.supabaseFlow.getSelectedMode() === 'training' &&
        (!Number.isInteger(questionCount) || questionCount < 1)) {
        showSupabaseStatus('Informe uma quantidade de questões maior que zero.', 'warning');
        return;
    }

    elements.btnStartSupabaseQuiz.disabled = true;
    showSupabaseStatus('Carregando questões...', 'info');
    try {
        const result = await AppState.supabaseFlow.startQuiz({ questionCount });
        if (!result?.success) {
            showSupabaseStatus(
                result?.error || 'Não foi possível iniciar o quiz.',
                result?.insufficientQuestions ? 'warning' : 'danger'
            );
            return;
        }
    } catch (error) {
        console.error('Falha ao iniciar quiz pelo Supabase:', error);
        showSupabaseStatus(`Não foi possível iniciar o quiz: ${error.message}`, 'danger');
    } finally {
        elements.btnStartSupabaseQuiz.disabled = false;
    }
}

// JSON File Handling
function handleFileSelect(event) {
    if (AppState.jsonUploadHandler) {
        AppState.jsonUploadHandler.handleFileSelect(event);
    }
}

function copyJsonModel() {
    const jsonModel = `{
  "nomeSimulado": "AWS Certified AI Practitioner (AIF-C01)",
  "descricao": "Descrição do simulado.",
  "tags": ["AWS", "AI Practitioner", "AIF-C01"],
  "questoes": [
    {
      "id": 1,
      "dominio": "machine-learning",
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

// Quiz Start from JSON (uses the globally stored JSON data)
window.startQuizFromJson = function(mode) {
    if (!window.currentJsonData) {
        alert('Nenhum dado JSON carregado. Por favor, valide um arquivo primeiro.');
        return;
    }
    
    const questions = window.currentJsonData.questoes;
    AppState.activeQuizConfig = null;
    elements.saveResultStatus.classList.add('d-none');
    elements.saveResultStatus.textContent = '';
    
    if (mode === 'training') {
        AppState.quizMode = mode;
        // Iniciar modo treino
        if (!AppState.trainingUI) {
            AppState.trainingUI = new TrainingUI(elements);
        }
        AppState.trainingUI.start(questions);
    } else if (mode === 'exam') {
        AppState.quizMode = mode;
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
async function initApp() {
    console.log('AWS Certification Simulator inicializado');
    renderAWSResources();
    
    // Initialize JSON Upload Handler
    AppState.jsonUploadHandler = new JsonUploadHandler(elements);
    
    setupEventListeners();

    if (isSupabaseConfigured()) {
        try {
            await authService.initialize();
            authService.addAuthListener((event, user) => {
                renderAuthState(user);
                if (event === 'signed_out' &&
                    ['dashboard-section', 'admin-users-section'].includes(AppState.currentSection)) {
                    showSection('home-section');
                }
            });
            renderAuthState();
        } catch (error) {
            console.error('Falha ao inicializar autenticação:', error);
            showAuthStatus(`Não foi possível inicializar autenticação: ${error.message}`, 'danger');
        }
    }
    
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