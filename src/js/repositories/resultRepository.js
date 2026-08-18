// Result Repository
// Repositório para salvar e recuperar resultados detalhados de exames

import { supabase } from './supabaseClient.js';
import { getCurrentUser } from './supabaseClient.js';

/**
 * Salva o resultado de um exame no Supabase
 * @param {Object} resultData - Dados do resultado
 * @param {string} resultData.examAttemptId - ID da tentativa de exame
 * @param {string} resultData.certificationId - ID da certificação
 * @param {string} resultData.mode - Modo do exame (apenas 'exam' deve ser salvo)
 * @param {number} resultData.totalQuestions - Total de questões
 * @param {number} resultData.correctAnswers - Respostas corretas
 * @param {number} resultData.score - Pontuação (0-100)
 * @param {number} resultData.timeElapsedSeconds - Tempo decorrido
 * @param {Array} resultData.domainPerformance - Desempenho por domínio
 * @returns {Promise<Object>} - Resultado salvo
 */
export async function saveExamResult(resultData) {
  try {
    // Valida se usuário está autenticado
    const user = await getCurrentUser();
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    // Valida se é modo simulado (apenas simulados devem ser salvos)
    if (resultData.mode !== 'exam') {
      console.log('Resultado não salvo: modo não é simulado');
      return {
        success: false,
        notSaved: true,
        reason: 'Apenas resultados de simulados são salvos'
      };
    }

    // Salva no Supabase usando examRepository
    const { createExamAttempt, completeExamAttempt } = await import('./examRepository.js');

    // Se não tem examAttemptId, cria uma nova tentativa
    let examAttemptId = resultData.examAttemptId;
    if (!examAttemptId) {
      const attempt = await createExamAttempt({
        userId: user.id,
        certificationId: resultData.certificationId,
        mode: resultData.mode,
        totalQuestions: resultData.totalQuestions,
        timeLimitSeconds: resultData.timeLimitSeconds || 5400
      });
      examAttemptId = attempt.id;
    }

    // Finaliza a tentativa com os resultados
    const completedAttempt = await completeExamAttempt(examAttemptId, {
      correctAnswers: resultData.correctAnswers,
      score: resultData.score,
      timeElapsedSeconds: resultData.timeElapsedSeconds
    });

    // Salva desempenho por domínio (se fornecido)
    if (resultData.domainPerformance && resultData.domainPerformance.length > 0) {
      await saveDomainPerformance(examAttemptId, resultData.domainPerformance);
    }

    return {
      success: true,
      examAttemptId,
      data: completedAttempt
    };
  } catch (error) {
    console.error('Erro ao salvar resultado:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Salva desempenho por domínio
 * @param {string} examAttemptId - ID da tentativa de exame
 * @param {Array} domainPerformance - Array de desempenho por domínio
 * @returns {Promise<Object>} - Resultado do salvamento
 */
async function saveDomainPerformance(examAttemptId, domainPerformance) {
  try {
    // Nota: Em uma implementação completa, teríamos uma tabela específica
    // para desempenho por domínio. Por enquanto, vamos armazenar como JSON
    // na tabela exam_attempts ou criar uma tabela separada.

    // Para simplificar, vamos adicionar como metadata na tentativa
    const { error } = await supabase
      .from('exam_attempts')
      .update({
        domain_performance: domainPerformance
      })
      .eq('id', examAttemptId);

    if (error) {
      console.error('Erro ao salvar desempenho por domínio:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Erro ao salvar desempenho por domínio:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Obtém resultados de exames de um usuário
 * @param {string} userId - ID do usuário
 * @param {Object} options - Opções de busca
 * @param {string} options.certificationId - ID da certificação (opcional)
 * @param {number} options.limit - Limite de resultados (opcional)
 * @returns {Promise<Array>} - Array de resultados
 */
export async function getUserExamResults(userId, options = {}) {
  try {
    const { certificationId, limit } = options;

    let query = supabase
      .from('exam_attempts')
      .select(`
        *,
        certifications (*)
      `)
      .eq('user_id', userId)
      .eq('mode', 'exam')
      .eq('was_submitted', true);

    if (certificationId) {
      query = query.eq('certification_id', certificationId);
    }

    query = query.order('submitted_at', { ascending: false, nullsFirst: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao buscar resultados:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Erro ao buscar resultados:', error);
    throw error;
  }
}

/**
 * Obtém o melhor resultado de um usuário para uma certificação
 * @param {string} userId - ID do usuário
 * @param {string} certificationId - ID da certificação
 * @returns {Promise<Object|null>} - Melhor resultado ou null
 */
export async function getBestResult(userId, certificationId) {
  try {
    const { data, error } = await supabase
      .from('exam_attempts')
      .select('*')
      .eq('user_id', userId)
      .eq('certification_id', certificationId)
      .eq('mode', 'exam')
      .eq('was_submitted', true)
      .order('score', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.error('Erro ao buscar melhor resultado:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Erro ao buscar melhor resultado:', error);
    return null;
  }
}

/**
 * Obtém estatísticas agregadas de um usuário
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
      .eq('mode', 'exam')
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
        averageTime: 0,
        totalCorrect: 0,
        totalQuestions: 0,
        passRate: 0
      };
    }

    const scores = attempts.map(a => a.score);
    const times = attempts.map(a => a.time_elapsed_seconds);
    const totalCorrect = attempts.reduce((sum, a) => sum + a.correct_answers, 0);
    const totalQuestions = attempts.reduce((sum, a) => sum + a.total_questions, 0);
    const passedAttempts = attempts.filter(a => a.score >= 70).length; // AWS geralmente exige 70%

    return {
      totalAttempts: attempts.length,
      averageScore: scores.reduce((sum, score) => sum + score, 0) / scores.length,
      bestScore: Math.max(...scores),
      worstScore: Math.min(...scores),
      averageTime: times.reduce((sum, time) => sum + time, 0) / times.length,
      totalCorrect,
      totalQuestions,
      passRate: (passedAttempts / attempts.length) * 100
    };
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    throw error;
  }
}

/**
 * Obtém histórico recente de resultados
 * @param {string} userId - ID do usuário
 * @param {number} limit - Limite de resultados
 * @returns {Promise<Array>} - Array de resultados recentes
 */
export async function getRecentResults(userId, limit = 10) {
  try {
    const { data, error } = await supabase
      .from('exam_attempts')
      .select(`
        *,
        certifications (*)
      `)
      .eq('user_id', userId)
      .eq('mode', 'exam')
      .eq('was_submitted', true)
      .order('submitted_at', { ascending: false, nullsFirst: false })
      .limit(limit);

    if (error) {
      console.error('Erro ao buscar resultados recentes:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Erro ao buscar resultados recentes:', error);
    throw error;
  }
}

/**
 * Obtém resultados agrupados por certificação
 * @param {string} userId - ID do usuário
 * @returns {Promise<Array>} - Array de resultados agrupados
 */
export async function getResultsByCertification(userId) {
  try {
    const { data, error } = await supabase
      .from('exam_attempts')
      .select(`
        certification_id,
        certifications!inner (*),
        score,
        submitted_at
      `)
      .eq('user_id', userId)
      .eq('mode', 'exam')
      .eq('was_submitted', true)
      .order('submitted_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar resultados por certificação:', error);
      throw error;
    }

    // Agrupa por certificação
    const grouped = {};
    (data || []).forEach(result => {
      const certId = result.certification_id;
      if (!grouped[certId]) {
        grouped[certId] = {
          certification: result.certifications,
          attempts: [],
          bestScore: 0,
          averageScore: 0,
          totalAttempts: 0
        };
      }
      grouped[certId].attempts.push(result);
      grouped[certId].totalAttempts++;
      if (result.score > grouped[certId].bestScore) {
        grouped[certId].bestScore = result.score;
      }
    });

    // Calcula médias
    Object.values(grouped).forEach(group => {
      const scores = group.attempts.map(a => a.score);
      group.averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    });

    return Object.values(grouped);
  } catch (error) {
    console.error('Erro ao buscar resultados por certificação:', error);
    throw error;
  }
}

/**
 * Deleta um resultado de exame
 * @param {string} examAttemptId - ID da tentativa de exame
 * @returns {Promise<boolean>} - true se deletado com sucesso
 */
export async function deleteExamResult(examAttemptId) {
  try {
    const { error } = await supabase
      .from('exam_attempts')
      .delete()
      .eq('id', examAttemptId);

    if (error) {
      console.error('Erro ao deletar resultado:', error);
      throw error;
    }

    return true;
  } catch (error) {
    console.error('Erro ao deletar resultado:', error);
    throw error;
  }
}

/**
 * Verifica se um usuário já tem resultados para uma certificação
 * @param {string} userId - ID do usuário
 * @param {string} certificationId - ID da certificação
 * @returns {Promise<boolean>} - true se tem resultados, false caso contrário
 */
export async function hasResultsForCertification(userId, certificationId) {
  try {
    const { count, error } = await supabase
      .from('exam_attempts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('certification_id', certificationId)
      .eq('mode', 'exam')
      .eq('was_submitted', true);

    if (error) {
      console.error('Erro ao verificar resultados:', error);
      return false;
    }

    return count > 0;
  } catch (error) {
    console.error('Erro ao verificar resultados:', error);
    return false;
  }
}

export default {
  saveExamResult,
  getUserExamResults,
  getBestResult,
  getUserExamStats,
  getRecentResults,
  getResultsByCertification,
  deleteExamResult,
  hasResultsForCertification
};