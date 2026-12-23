import test from 'node:test';
import assert from 'node:assert/strict';
import { ExamMode } from '../src/js/quiz/examMode.js';
import { QuizEngine } from '../src/js/quiz/quizEngine.js';
import { QuizResult } from '../src/js/quiz/quizModel.js';
import { ExamUI } from '../src/js/ui/examUI.js';

const questions = [
    {
        id: 1,
        enunciado: 'Question one',
        tipo: 'unica',
        alternativas: [
            { id: 'a', texto: 'Correct' },
            { id: 'b', texto: 'Incorrect' }
        ],
        respostasCorretas: ['a'],
        explicacao: 'Explanation'
    },
    {
        id: 2,
        enunciado: 'Question two',
        tipo: 'multipla',
        alternativas: [
            { id: 'a', texto: 'Correct' },
            { id: 'b', texto: 'Correct' }
        ],
        respostasCorretas: ['a', 'b'],
        explicacao: 'Explanation'
    }
];

test('empty answer selections do not count as answered', () => {
    const engine = new QuizEngine({ mode: 'exam', totalQuestions: questions.length });
    engine.loadQuestions(questions);
    engine.start();

    engine.submitAnswer(['a']);
    engine.nextQuestion();
    engine.submitAnswer([]);

    assert.deepEqual(engine.getProgress(), {
        answered: 1,
        total: 2,
        percentage: 50
    });
    assert.equal(engine.getUnansweredCount(), 1);

    engine.reset();
});

test('manual exam submission permits unanswered questions and reports them', () => {
    const engine = new QuizEngine({ mode: 'exam', totalQuestions: questions.length });
    engine.loadQuestions(questions);
    const exam = new ExamMode(engine, null);
    let submittedCount = 0;
    let submittedResult;

    exam.setCallbacks({
        onExamSubmitted(result) {
            submittedCount++;
            submittedResult = result;
        }
    });
    exam.start();
    engine.submitAnswer(['a']);

    assert.equal(exam.getStatistics().unanswered, 1);
    assert.equal(exam.canSubmit().canSubmit, true);
    assert.equal(exam.submitExam(), true);
    assert.equal(exam.submitExam(), false);
    assert.equal(submittedCount, 1);
    assert.equal(submittedResult.correctAnswers, 1);
    assert.equal(submittedResult.unanswered, 1);
});

test('quiz result aggregates correct, wrong, and unanswered questions by domain', () => {
    const result = new QuizResult({ totalQuestions: 3, mode: 'exam' });
    const [first, second] = questions.map(question => ({
        ...question,
        domain: 'development'
    }));
    const third = {
        ...questions[0],
        id: 3,
        domain: 'security'
    };

    result.addQuestionResult({ question: first, userAnswers: ['a'], isCorrect: true });
    result.addQuestionResult({ question: second, userAnswers: ['a'], isCorrect: false });
    result.addQuestionResult({ question: third, userAnswers: [], isCorrect: false });

    assert.deepEqual(result.getDomainPerformance(), {
        development: {
            total: 2,
            correct: 1,
            wrong: 1,
            unanswered: 0,
            percentage: 50
        },
        security: {
            total: 1,
            correct: 0,
            wrong: 0,
            unanswered: 1,
            percentage: 0
        }
    });
});

test('exam UI displays the result before invoking its persistence callback', () => {
    const ui = new ExamUI({});
    const events = [];
    const result = { percentage: 80 };

    ui.stopTimerDisplay = () => events.push('timer-stopped');
    ui.showResults = receivedResult => {
        assert.equal(receivedResult, result);
        events.push('result-shown');
    };
    ui.onSubmitted = receivedResult => {
        assert.equal(receivedResult, result);
        events.push('persist-requested');
    };

    ui.handleExamSubmitted(result);

    assert.deepEqual(events, ['timer-stopped', 'result-shown', 'persist-requested']);
});

test('exam navigation tracks answered, marked, and current questions', () => {
    const engine = new QuizEngine({ mode: 'exam', totalQuestions: questions.length });
    engine.loadQuestions(questions);
    const exam = new ExamMode(engine, null);
    exam.start();
    exam.selectAlternative('a');
    exam.markForReview();

    let navigation = exam.getNavigationState();
    assert.deepEqual(navigation.questions[0], {
        index: 0,
        id: 1,
        isAnswered: true,
        isMarked: true,
        isCurrent: true
    });

    assert.equal(exam.goToQuestion(1), true);
    navigation = exam.getNavigationState();
    assert.equal(navigation.questions[1].isCurrent, true);
    assert.equal(navigation.questions[1].isAnswered, false);

    engine.reset();
});

test('timer expiration finalizes the exam and emits one result', async () => {
    const engine = new QuizEngine({
        mode: 'exam',
        totalQuestions: questions.length,
        timeLimit: 1
    });
    engine.loadQuestions(questions);
    const exam = new ExamMode(engine, 1);
    let submittedCount = 0;

    exam.setCallbacks({
        onExamSubmitted() {
            submittedCount++;
        }
    });
    exam.start();

    try {
        await new Promise(resolve => setTimeout(resolve, 1100));
        assert.equal(exam.getState().isExamSubmitted, true);
        assert.equal(submittedCount, 1);
        assert.equal(exam.getStatistics().unanswered, 2);
    } finally {
        engine.stopTimer();
    }
});
