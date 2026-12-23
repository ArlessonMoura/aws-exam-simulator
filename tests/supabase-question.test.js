import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeQuestion } from '../src/js/repositories/questionMapper.js';
import { Question } from '../src/js/quiz/quizModel.js';
import { getImportScope, getQuestionDomainSlug, mapQuestionForImport } from '../scripts/import-questions.js';
import { validateJson } from '../src/js/utils/jsonValidator.js';

test('normalizes Supabase single-answer questions and domain slug for the quiz model', () => {
  const question = normalizeQuestion({
    id: 'question-1',
    certification_id: 'cert-1',
    domain_id: 'domain-uuid',
    domains: { domain_id: 'development' },
    question_text: 'Which service stores objects?',
    question_type: 'single',
    question_options: [
      { option_letter: 'B', option_text: 'Amazon EC2', is_correct: false },
      { option_letter: 'A', option_text: 'Amazon S3', is_correct: true }
    ]
  });

  const quizQuestion = new Question(question);
  assert.equal(quizQuestion.enunciado, 'Which service stores objects?');
  assert.deepEqual(quizQuestion.alternativas.map(option => option.id), ['a', 'b']);
  assert.equal(quizQuestion.tipo, 'unica');
  assert.equal(quizQuestion.domain, 'development');
  assert.equal(quizQuestion.isCorrect(['a']), true);
});

test('normalizes multiple-answer keys and rejects questions without an answer key', () => {
  const questionData = {
    id: 'question-2',
    question_text: 'Choose two services.',
    question_type: 'multiple',
    question_options: [
      { option_letter: 'A', option_text: 'Amazon S3' },
      { option_letter: 'B', option_text: 'Amazon EC2' },
      { option_letter: 'C', option_text: 'Amazon RDS' }
    ],
    question_alternatives: [{ correct_options: ['A', 'C'] }]
  };
  const question = normalizeQuestion(questionData);

  assert.equal(question.tipo, 'multipla');
  assert.deepEqual(question.respostasCorretas, ['a', 'c']);
  const questionWithSingularRelation = normalizeQuestion({
    ...questionData,
    question_alternatives: { correct_options: ['A', 'C'] }
  });
  assert.deepEqual(questionWithSingularRelation.respostasCorretas, ['a', 'c']);
  assert.throws(
    () => normalizeQuestion({
      id: 'question-3',
      question_text: 'Missing key',
      question_type: 'single',
      question_options: [{ option_letter: 'A', option_text: 'Option A', is_correct: false }]
    }),
    /sem gabarito/
  );
});

test('maps JSON question and answer keys into Supabase question tables', () => {
  const mapped = mapQuestionForImport({
    enunciado: 'Select two correct choices.',
    tipo: 'multipla',
    alternativas: [
      { id: 'a', texto: 'First' },
      { id: 'b', texto: 'Second' },
      { id: 'c', texto: 'Third' }
    ],
    respostasCorretas: ['a', 'c'],
    explicacao: 'A and C are correct.'
  }, {
    certificationId: 'cert-1',
    domainId: 'domain-1',
    sourceKey: 'fixture:1'
  });

  assert.equal(mapped.question.certification_id, 'cert-1');
  assert.equal(mapped.question.domain_id, 'domain-1');
  assert.equal(mapped.question.question_type, 'multiple');
  assert.deepEqual(mapped.options.map(option => option.option_letter), ['A', 'B', 'C']);
  assert.deepEqual(mapped.correctLetters, ['A', 'C']);
  assert.throws(
    () => mapQuestionForImport({
      enunciado: 'Invalid option IDs',
      tipo: 'unica',
      alternativas: [{ id: 'option-a', texto: 'A' }],
      respostasCorretas: ['option-a']
    }, { certificationId: 'cert-1', domainId: null, sourceKey: 'fixture:2' }),
    /Use A-H/
  );
});

test('resolves per-question domain, with folder domain fallback and conflict guard', () => {
  assert.equal(getQuestionDomainSlug({ dominio: 'security' }), 'security');
  assert.equal(getQuestionDomainSlug({}, 'development'), 'development');
  assert.throws(
    () => getQuestionDomainSlug({ dominio: 'security' }, 'deployment'),
    /não corresponde à pasta/
  );
});

test('validates optional domain slug and certification folder scope', () => {
  const validPackage = {
    nomeSimulado: 'DVA-C02 sample',
    descricao: 'Question package',
    tags: [],
    questoes: [{
      id: 1,
      dominio: 'troubleshooting',
      enunciado: 'Question?',
      tipo: 'unica',
      alternativas: [{ id: 'a', texto: 'A' }, { id: 'b', texto: 'B' }],
      respostasCorretas: ['a'],
      explicacao: 'Reason.'
    }]
  };
  assert.equal(validateJson(validPackage).valid, true);
  assert.equal(validateJson({
    ...validPackage,
    questoes: [{ ...validPackage.questoes[0], dominio: 'Troubleshooting' }]
  }).valid, false);

  assert.deepEqual(
    getImportScope('AIF-C01/ai-services/practice.json'),
    { certificationCode: 'AIF-C01', domainSlug: 'ai-services' }
  );
  assert.deepEqual(
    getImportScope('CLF-C02/practice.json'),
    { certificationCode: 'CLF-C02', domainSlug: null }
  );
  assert.throws(() => getImportScope('practice.json'), /pasta de certificação/);
});
