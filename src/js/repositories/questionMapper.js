/**
 * Normaliza uma questão do Supabase para o formato do Quiz Model.
 * @param {Object} supabaseQuestion - Questão do Supabase
 * @returns {Object|null} - Questão normalizada
 */
export function normalizeQuestion(supabaseQuestion) {
  if (!supabaseQuestion) {
    return null;
  }

  const options = (supabaseQuestion.question_options || [])
    .map(option => ({
      id: option.option_letter.toLowerCase(),
      texto: option.option_text,
      letter: option.option_letter
    }))
    .sort((a, b) => a.letter.localeCompare(b.letter));

  const alternativesRelation = supabaseQuestion.question_alternatives;
  const alternativeAnswer = Array.isArray(alternativesRelation)
    ? alternativesRelation[0]
    : alternativesRelation;
  const correctAnswers = supabaseQuestion.question_type === 'multiple'
    ? (alternativeAnswer?.correct_options || [])
    : (supabaseQuestion.question_options || [])
      .filter(option => option.is_correct)
      .map(option => option.option_letter);
  const domain = Array.isArray(supabaseQuestion.domains)
    ? supabaseQuestion.domains[0]
    : supabaseQuestion.domains;

  if (!supabaseQuestion.question_text || options.length === 0 || correctAnswers.length === 0) {
    throw new Error(`Questão Supabase inválida ou sem gabarito (ID: ${supabaseQuestion.id}).`);
  }

  return {
    id: supabaseQuestion.id,
    enunciado: supabaseQuestion.question_text,
    tipo: supabaseQuestion.question_type === 'multiple' ? 'multipla' : 'unica',
    alternativas: options.map(({ id, texto }) => ({ id, texto })),
    respostasCorretas: correctAnswers.map(answer => answer.toLowerCase()),
    explicacao: supabaseQuestion.explanation || '',
    domain: domain?.domain_id || null,
    certification: supabaseQuestion.certification_id
  };
}

/**
 * Normaliza um array de questões do Supabase para o formato do Quiz Model.
 * @param {Array} supabaseQuestions - Array de questões do Supabase
 * @returns {Array} - Array de questões normalizadas
 */
export function normalizeQuestions(supabaseQuestions) {
  return supabaseQuestions.map(normalizeQuestion).filter(question => question !== null);
}
