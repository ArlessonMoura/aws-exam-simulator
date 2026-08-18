// Question Repository
// Repositório para acessar dados de questões do Supabase

import { supabase } from './supabaseClient.js';

/**
 * Obtém questões de uma certificação
 * @param {string} certificationId - ID da certificação
 * @param {Object} options - Opções de busca
 * @param {number} options.limit - Limite de questões
 * @param {string} options.domainId - ID do domínio (opcional)
 * @param {string} options.difficulty - Dificuldade (opcional)
 * @param {string} options.questionType - Tipo de questão (opcional)
 * @returns {Promise<Array>} - Array de questões com opções
 */
export async function getQuestionsByCertification(certificationId, options = {}) {
  try {
    const { limit, domainId, difficulty, questionType } = options;

    let query = supabase
      .from('questions')
      .select(`
        *,
        question_options (*),
        question_alternatives (*)
      `)
      .eq('certification_id', certificationId)
      .eq('is_active', true);

    if (domainId) {
      query = query.eq('domain_id', domainId);
    }

    if (difficulty) {
      query = query.eq('difficulty', difficulty);
    }

    if (questionType) {
      query = query.eq('question_type', questionType);
    }

    if (limit) {
      query = query.limit(limit);
    }

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao buscar questões:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar questões:', err);
    throw err;
  }
}

/**
 * Obtém questões de um domínio específico
 * @param {string} domainId - ID do domínio
 * @param {Object} options - Opções de busca
 * @param {number} options.limit - Limite de questões
 * @returns {Promise<Array>} - Array de questões com opções
 */
export async function getQuestionsByDomain(domainId, options = {}) {
  try {
    const { limit } = options;

    let query = supabase
      .from('questions')
      .select(`
        *,
        question_options (*),
        question_alternatives (*)
      `)
      .eq('domain_id', domainId)
      .eq('is_active', true);

    if (limit) {
      query = query.limit(limit);
    }

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao buscar questões por domínio:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar questões por domínio:', err);
    throw err;
  }
}

/**
 * Obtém uma questão por ID
 * @param {string} questionId - ID da questão
 * @returns {Promise<Object|null>} - Questão com opções ou null
 */
export async function getQuestionById(questionId) {
  try {
    const { data, error } = await supabase
      .from('questions')
      .select(`
        *,
        question_options (*),
        question_alternatives (*)
      `)
      .eq('id', questionId)
      .single();

    if (error) {
      console.error('Erro ao buscar questão por ID:', error);
      return null;
    }

    return data;
  } catch (err) {
    console.error('Erro ao buscar questão por ID:', err);
    return null;
  }
}

/**
 * Obtém questões aleatórias de uma certificação
 * @param {string} certificationId - ID da certificação
 * @param {number} count - Quantidade de questões
 * @returns {Promise<Array>} - Array de questões com opções
 */
export async function getRandomQuestions(certificationId, count) {
  try {
    // Primeiro obtém todas as questões
    const { data, error } = await supabase
      .from('questions')
      .select(`
        *,
        question_options (*),
        question_alternatives (*)
      `)
      .eq('certification_id', certificationId)
      .eq('is_active', true);

    if (error) {
      console.error('Erro ao buscar questões aleatórias:', error);
      throw error;
    }

    // Embaralha e limita
    const shuffled = data.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  } catch (err) {
    console.error('Erro ao buscar questões aleatórias:', err);
    throw err;
  }
}

/**
 * Obtém questões por dificuldade
 * @param {string} certificationId - ID da certificação
 * @param {string} difficulty - Dificuldade (easy, medium, hard)
 * @param {number} limit - Limite de questões
 * @returns {Promise<Array>} - Array de questões com opções
 */
export async function getQuestionsByDifficulty(certificationId, difficulty, limit) {
  try {
    const { data, error } = await supabase
      .from('questions')
      .select(`
        *,
        question_options (*),
        question_alternatives (*)
      `)
      .eq('certification_id', certificationId)
      .eq('difficulty', difficulty)
      .eq('is_active', true)
      .limit(limit)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar questões por dificuldade:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar questões por dificuldade:', err);
    throw err;
  }
}

/**
 * Obtém o total de questões de uma certificação
 * @param {string} certificationId - ID da certificação
 * @returns {Promise<number>} - Total de questões
 */
export async function getQuestionCount(certificationId) {
  try {
    const { count, error } = await supabase
      .from('questions')
      .select('*', { count: 'exact', head: true })
      .eq('certification_id', certificationId)
      .eq('is_active', true);

    if (error) {
      console.error('Erro ao contar questões:', error);
      return 0;
    }

    return count || 0;
  } catch (err) {
    console.error('Erro ao contar questões:', err);
    return 0;
  }
}

/**
 * Normaliza uma questão do Supabase para o formato do Quiz Model
 * @param {Object} supabaseQuestion - Questão do Supabase
 * @returns {Object} - Questão normalizada
 */
export function normalizeQuestion(supabaseQuestion) {
  if (!supabaseQuestion) {
    return null;
  }

  // Mapeia as opções
  const options = supabaseQuestion.question_options?.map(opt => ({
    id: opt.id,
    letter: opt.option_letter,
    text: opt.option_text,
    isCorrect: opt.is_correct
  })) || [];

  // Ordena as opções por letra
  options.sort((a, b) => a.letter.localeCompare(b.letter));

  // Para questões do tipo 'multiple', usa question_alternatives
  let correctAnswers = [];
  if (supabaseQuestion.question_type === 'multiple' && supabaseQuestion.question_alternatives?.[0]) {
    correctAnswers = supabaseQuestion.question_alternatives[0].correct_options || [];
  } else {
    // Para questões do tipo 'single', usa question_options
    correctAnswers = options
      .filter(opt => opt.isCorrect)
      .map(opt => opt.letter);
  }

  return {
    id: supabaseQuestion.id,
    question: supabaseQuestion.question_text,
    type: supabaseQuestion.question_type,
    options: options,
    correctAnswers: correctAnswers,
    explanation: supabaseQuestion.explanation || '',
    difficulty: supabaseQuestion.difficulty || 'medium',
    domainId: supabaseQuestion.domain_id,
    certificationId: supabaseQuestion.certification_id
  };
}

/**
 * Normaliza um array de questões do Supabase para o formato do Quiz Model
 * @param {Array} supabaseQuestions - Array de questões do Supabase
 * @returns {Array} - Array de questões normalizadas
 */
export function normalizeQuestions(supabaseQuestions) {
  return supabaseQuestions.map(normalizeQuestion).filter(q => q !== null);
}

/**
 * Obtém questões normalizadas para o Quiz Engine
 * @param {string} certificationId - ID da certificação
 * @param {Object} options - Opções de busca
 * @returns {Promise<Array>} - Array de questões normalizadas
 */
export async function getNormalizedQuestions(certificationId, options = {}) {
  try {
    const supabaseQuestions = await getQuestionsByCertification(certificationId, options);
    return normalizeQuestions(supabaseQuestions);
  } catch (err) {
    console.error('Erro ao obter questões normalizadas:', err);
    throw err;
  }
}

/**
 * Obtém questões normalizadas por domínio
 * @param {string} domainId - ID do domínio
 * @param {Object} options - Opções de busca
 * @returns {Promise<Array>} - Array de questões normalizadas
 */
export async function getNormalizedQuestionsByDomain(domainId, options = {}) {
  try {
    const supabaseQuestions = await getQuestionsByDomain(domainId, options);
    return normalizeQuestions(supabaseQuestions);
  } catch (err) {
    console.error('Erro ao obter questões normalizadas por domínio:', err);
    throw err;
  }
}

/**
 * Obtém questões normalizadas aleatórias
 * @param {string} certificationId - ID da certificação
 * @param {number} count - Quantidade de questões
 * @returns {Promise<Array>} - Array de questões normalizadas
 */
export async function getNormalizedRandomQuestions(certificationId, count) {
  try {
    const supabaseQuestions = await getRandomQuestions(certificationId, count);
    return normalizeQuestions(supabaseQuestions);
  } catch (err) {
    console.error('Erro ao obter questões normalizadas aleatórias:', err);
    throw err;
  }
}

export default {
  getQuestionsByCertification,
  getQuestionsByDomain,
  getQuestionById,
  getRandomQuestions,
  getQuestionsByDifficulty,
  getQuestionCount,
  normalizeQuestion,
  normalizeQuestions,
  getNormalizedQuestions,
  getNormalizedQuestionsByDomain,
  getNormalizedRandomQuestions
};