import assert from 'node:assert/strict';
import test from 'node:test';
import {
  makeSourceKey,
  makeSourceKeyCandidates,
  mapQuestionForImport,
  validateQuestionImportPackage
} from '../supabase/functions/_shared/questionImport.js';
import { createQuestionAuthoringPrompt } from '../src/js/ui/adminQuestionImportUI.js';

const validPackage = {
  nomeSimulado: 'AIF-C01 sample',
  descricao: 'Question package',
  tags: ['AWS'],
  questoes: [{
    id: 1,
    dominio: 'ai-services',
    enunciado: 'Question?',
    tipo: 'unica',
    alternativas: [
      { id: 'c', texto: 'Correct' },
      { id: 'h', texto: 'Incorrect' }
    ],
    respostasCorretas: ['c'],
    explicacao: 'Reason.'
  }]
};

test('requires a valid per-question domain for administrative import', () => {
  assert.equal(validateQuestionImportPackage(validPackage, ['ai-services']).valid, true);
  assert.match(
    validateQuestionImportPackage({
      ...validPackage,
      questoes: [{ ...validPackage.questoes[0], dominio: '' }]
    }, ['ai-services']).errors.join(' '),
    /informe o campo "dominio"/
  );
  assert.match(
    validateQuestionImportPackage({
      ...validPackage,
      questoes: [{ ...validPackage.questoes[0], dominio: 'security' }]
    }, ['ai-services']).errors.join(' '),
    /não pertence à certificação selecionada/
  );
});

test('preserves answer letters when mapping a question with non-sequential alternative IDs', () => {
  const mapped = mapQuestionForImport(validPackage.questoes[0], {
    certificationId: 'cert-1',
    domainId: 'domain-1',
    sourceKey: 'fixture:1'
  });

  assert.deepEqual(mapped.options.map(option => option.option_letter), ['C', 'H']);
  assert.deepEqual(mapped.options.map(option => option.is_correct), [true, false]);
});

test('generates stable source keys and a certification-scoped AI authoring prompt', async () => {
  assert.equal(
    await makeSourceKey('AIF-C01', 'admin/questions.json', 7),
    await makeSourceKey('AIF-C01', 'admin/questions.json', 7)
  );
  const prompt = createQuestionAuthoringPrompt({
    code: 'AIF-C01',
    name: 'AWS Certified AI Practitioner',
    domains: [{ domain_id: 'ai-services', name: 'AI Services' }]
  });
  assert.match(prompt, /ai-services/);
  assert.match(prompt, /"respostasCorretas"/);
  assert.match(prompt, /justifique objetivamente cada alternativa/);
  assert.match(prompt, /por que cada opção incorreta está errada/);
  assert.match(prompt, /não deixe alternativas sem justificativa/);
  assert.match(prompt, /somente um objeto JSON válido/);

  const adminCandidates = await makeSourceKeyCandidates(
    'AIF-C01',
    'AIF-C01/questions.json',
    'questions.json',
    7,
    'ai-services'
  );
  const cliCandidates = await makeSourceKeyCandidates(
    'AIF-C01',
    'AIF-C01/ai-services/questions.json',
    'questions.json',
    7,
    'ai-services'
  );
  assert.ok(adminCandidates.some(key => cliCandidates.includes(key)));
});
