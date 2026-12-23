// Exam Repository
// Repositório para gerenciar tentativas de exame dos usuários

import { supabase } from './supabaseClient.js';

/**
 * Cria uma nova tentativa de exame
 * @param {Object} examData - Dados da tentativa de exame
 * @param {string} examData.userId - ID do usuário
 * @param {string} examData.certificationId - ID da certificação
 * @param {string} examData.mode - Modo do exame (training ou exam)
 * @param {number} examData.totalQuestions - Total de questões
 * @param {number} examData.timeLimitSeconds - Tempo limite em segundos
 * @returns {Promise<Object>} - Tentativa de exame criada
 */
export async function createExamAttempt(examData) {
  try {
    const { data, error } = await supabase
      .from('exam_attempts')
      .insert({
        user_id: examData.userId,
        certification_id: examData.certificationId,
        mode: examData.mode,
        total_questions: examData.totalQuestions,
        correct_answers: 0,
        score: 0,
        time_elapsed_seconds: 0,
        time_limit_seconds: examData.timeLimitSeconds,
        was_completed: false,
        was_submitted: false
      })
      .select()
      .single();

    if (error) {
      console.error('Erro ao criar tentativa de exame:', error);
      throw error;
    }

    return data;
  } catch (err) {
    console.error('Erro ao criar tentativa de exame:', err);
    throw err;
  }
}

/**
 * Atualiza uma tentativa de exame
 * @param {string} examAttemptId - ID da tentativa de exame
 * @param {Object} updateData - Dados para atualizar
 * @returns {Promise<Object>} - Tentativa de exame atualizada
 */
export async function updateExamAttempt(examAttemptId, updateData) {
  try {
    const { data, error } = await supabase
      .from('exam_attempts')
      .update(updateData)
      .eq('id', examAttemptId)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar tentativa de exame:', error);
      throw error;
    }

    return data;
  } catch (err) {
    console.error('Erro ao atualizar tentativa de exame:', err);
    throw err;
  }
}

/**
 * Finaliza uma tentativa de exame
 * @param {string} examAttemptId - ID da tentativa de exame
 * @param {Object} finalData - Dados finais
 * @param {number} finalData.correctAnswers - Respostas corretas
 * @param {number} finalData.score - Pontuação
 * @param {number} finalData.timeElapsedSeconds - Tempo decorrido
 * @returns {Promise<Object>} - Tentativa de exame finalizada
 */
export async function completeExamAttempt(examAttemptId, finalData) {
  try {
    const updateData = {
      correct_answers: finalData.correctAnswers,
      score: finalData.score,
      time_elapsed_seconds: finalData.timeElapsedSeconds,
      was_completed: true,
      was_submitted: true,
      submitted_at: new Date().toISOString()
    };
    if (finalData.domainPerformance) {
      updateData.domain_performance = finalData.domainPerformance;
    }

    const { data, error } = await supabase
      .from('exam_attempts')
      .update(updateData)
      .eq('id', examAttemptId)
      .select()
      .single();

    if (error) {
      console.error('Erro ao finalizar tentativa de exame:', error);
      throw error;
    }

    return data;
  } catch (err) {
    console.error('Erro ao finalizar tentativa de exame:', err);
    throw err;
  }
}

/**
 * Obtém uma tentativa de exame por ID
 * @param {string} examAttemptId - ID da tentativa de exame
 * @returns {Promise<Object|null>} - Tentativa de exame ou null
 */
export async function getExamAttemptById(examAttemptId) {
  try {
    const { data, error } = await supabase
      .from('exam_attempts')
      .select('*')
      .eq('id', examAttemptId)
      .single();

    if (error) {
      console.error('Erro ao buscar tentativa de exame:', error);
      return null;
    }

    return data;
  } catch (err) {
    console.error('Erro ao buscar tentativa de exame:', err);
    return null;
  }
}

/**
 * Obtém todas as tentativas de exame de um usuário
 * @param {string} userId - ID do usuário
 * @param {Object} options - Opções de busca
 * @param {string} options.certificationId - ID da certificação (opcional)
 * @param {string} options.mode - Modo do exame (opcional)
 * @param {number} options.limit - Limite de resultados (opcional)
 * @returns {Promise<Array>} - Array de tentativas de exame
 */
export async function getExamAttemptsByUser(userId, options = {}) {
  try {
    const { certificationId, mode, limit } = options;

    let query = supabase
      .from('exam_attempts')
      .select('*')
      .eq('user_id', userId);

    if (certificationId) {
      query = query.eq('certification_id', certificationId);
    }

    if (mode) {
      query = query.eq('mode', mode);
    }

    query = query.order('created_at', { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao buscar tentativas de exame:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar tentativas de exame:', err);
    throw err;
  }
}

/**
 * Obtém tentativas de exame com certificação
 * @param {string} userId - ID do usuário
 * @param {Object} options - Opções de busca
 * @returns {Promise<Array>} - Array de tentativas com certificação
 */
export async function getExamAttemptsWithCertification(userId, options = {}) {
  try {
    const { certificationId, mode, limit } = options;

    let query = supabase
      .from('exam_attempts')
      .select(`
        *,
        certifications (*)
      `)
      .eq('user_id', userId);

    if (certificationId) {
      query = query.eq('certification_id', certificationId);
    }

    if (mode) {
      query = query.eq('mode', mode);
    }

    query = query.order('created_at', { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao buscar tentativas com certificação:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar tentativas com certificação:', err);
    throw err;
  }
}

/**
 * Salva a resposta de uma questão
 * @param {Object} answerData - Dados da resposta
 * @param {string} answerData.examAttemptId - ID da tentativa de exame
 * @param {string} answerData.questionId - ID da questão
 * @param {Array<string>} answerData.selectedOptions - Opções selecionadas
 * @param {boolean} answerData.isCorrect - Se a resposta está correta
 * @param {boolean} answerData.isMarkedForReview - Se marcada para revisão
 * @returns {Promise<Object>} - Resposta salva
 */
export async function saveQuestionAnswer(answerData) {
  try {
    const { data, error } = await supabase
      .from('exam_attempt_answers')
      .upsert({
        exam_attempt_id: answerData.examAttemptId,
        question_id: answerData.questionId,
        selected_options: answerData.selectedOptions,
        is_correct: answerData.isCorrect,
        is_marked_for_review: answerData.isMarkedForReview || false,
        answered_at: new Date().toISOString()
      }, {
        onConflict: 'exam_attempt_id,question_id'
      })
      .select()
      .single();

    if (error) {
      console.error('Erro ao salvar resposta:', error);
      throw error;
    }

    return data;
  } catch (err) {
    console.error('Erro ao salvar resposta:', err);
    throw err;
  }
}

/**
 * Obtém todas as respostas de uma tentativa de exame
 * @param {string} examAttemptId - ID da tentativa de exame
 * @returns {Promise<Array>} - Array de respostas
 */
export async function getExamAttemptAnswers(examAttemptId) {
  try {
    const { data, error } = await supabase
      .from('exam_attempt_answers')
      .select('*')
      .eq('exam_attempt_id', examAttemptId)
      .order('answered_at', { ascending: true });

    if (error) {
      console.error('Erro ao buscar respostas:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar respostas:', err);
    throw err;
  }
}

/**
 * Obtém respostas de uma tentativa com questões
 * @param {string} examAttemptId - ID da tentativa de exame
 * @returns {Promise<Array>} - Array de respostas com questões
 */
export async function getExamAttemptAnswersWithQuestions(examAttemptId) {
  try {
    const { data, error } = await supabase
      .from('exam_attempt_answers')
      .select(`
        *,
        questions (*)
      `)
      .eq('exam_attempt_id', examAttemptId)
      .order('answered_at', { ascending: true });

    if (error) {
      console.error('Erro ao buscar respostas com questões:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar respostas com questões:', err);
    throw err;
  }
}

/**
 * Atualiza o status de revisão de uma resposta
 * @param {string} examAttemptId - ID da tentativa de exame
 * @param {string} questionId - ID da questão
 * @param {boolean} isMarkedForReview - Status de revisão
 * @returns {Promise<Object>} - Resposta atualizada
 */
export async function updateAnswerReviewStatus(examAttemptId, questionId, isMarkedForReview) {
  try {
    const { data, error } = await supabase
      .from('exam_attempt_answers')
      .update({ is_marked_for_review: isMarkedForReview })
      .eq('exam_attempt_id', examAttemptId)
      .eq('question_id', questionId)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar status de revisão:', error);
      throw error;
    }

    return data;
  } catch (err) {
    console.error('Erro ao atualizar status de revisão:', err);
    throw err;
  }
}

/**
 * Obtém estatísticas de exames de um usuário
 * @param {string} userId - ID do usuário
 * @param {string} certificationId - ID da certificação (opcional)
 * @returns {Promise<Object>} - Estatísticas
 */
export async function getUserExamStats(userId, certificationId = null) {
  try {
    let query = supabase
      .from('exam_attempts')
      .select('*')
      .eq('user_id', userId)
      .eq('was_submitted', true);

    if (certificationId) {
      query = query.eq('certification_id', certificationId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao buscar estatísticas:', error);
      throw error;
    }

    const attempts = data || [];

    if (attempts.length === 0) {
      return {
        totalAttempts: 0,
        averageScore: 0,
        bestScore: 0,
        worstScore: 0,
        totalCorrect: 0,
        totalQuestions: 0
      };
    }

    const scores = attempts.map(a => a.score);
    const totalCorrect = attempts.reduce((sum, a) => sum + a.correct_answers, 0);
    const totalQuestions = attempts.reduce((sum, a) => sum + a.total_questions, 0);

    return {
      totalAttempts: attempts.length,
      averageScore: scores.reduce((sum, score) => sum + score, 0) / scores.length,
      bestScore: Math.max(...scores),
      worstScore: Math.min(...scores),
      totalCorrect,
      totalQuestions
    };
  } catch (err) {
    console.error('Erro ao buscar estatísticas:', err);
    throw err;
  }
}

/**
 * Obtém histórico recente de exames
 * @param {string} userId - ID do usuário
 * @param {number} limit - Limite de resultados
 * @returns {Promise<Array>} - Array de tentativas recentes
 */
export async function getRecentExamHistory(userId, limit = 10) {
  try {
    const { data, error } = await supabase
      .from('exam_attempts')
      .select(`
        *,
        certifications (*)
      `)
      .eq('user_id', userId)
      .eq('was_submitted', true)
      .order('submitted_at', { ascending: false, nullsFirst: false })
      .limit(limit);

    if (error) {
      console.error('Erro ao buscar histórico:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar histórico:', err);
    throw err;
  }
}

/**
 * Deleta uma tentativa de exame (e suas respostas via cascade)
 * @param {string} examAttemptId - ID da tentativa de exame
 * @returns {Promise<boolean>} - true se deletado com sucesso
 */
export async function deleteExamAttempt(examAttemptId) {
  try {
    const { error } = await supabase
      .from('exam_attempts')
      .delete()
      .eq('id', examAttemptId);

    if (error) {
      console.error('Erro ao deletar tentativa de exame:', error);
      throw error;
    }

    return true;
  } catch (err) {
    console.error('Erro ao deletar tentativa de exame:', err);
    throw err;
  }
}

export default {
  createExamAttempt,
  updateExamAttempt,
  completeExamAttempt,
  getExamAttemptById,
  getExamAttemptsByUser,
  getExamAttemptsWithCertification,
  saveQuestionAnswer,
  getExamAttemptAnswers,
  getExamAttemptAnswersWithQuestions,
  updateAnswerReviewStatus,
  getUserExamStats,
  getRecentExamHistory,
  deleteExamAttempt
};