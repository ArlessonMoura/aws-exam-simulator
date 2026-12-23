// Certification Repository
// Repositório para acessar dados de certificações do Supabase

import { supabase } from './supabaseClient.js';

/**
 * Obtém todas as certificações
 * @returns {Promise<Array>} - Array de certificações
 */
export async function getAllCertifications() {
  try {
    const { data, error } = await supabase
      .from('certifications')
      .select('*')
      .order('code');

    if (error) {
      console.error('Erro ao buscar certificações:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar certificações:', err);
    throw err;
  }
}

/**
 * Obtém uma certificação por ID
 * @param {string} id - ID da certificação
 * @returns {Promise<Object|null>} - Certificação ou null
 */
export async function getCertificationById(id) {
  try {
    const { data, error } = await supabase
      .from('certifications')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Erro ao buscar certificação por ID:', error);
      return null;
    }

    return data;
  } catch (err) {
    console.error('Erro ao buscar certificação por ID:', err);
    return null;
  }
}

/**
 * Obtém uma certificação por código
 * @param {string} code - Código do exame (ex: 'AIF-C01')
 * @returns {Promise<Object|null>} - Certificação ou null
 */
export async function getCertificationByCode(code) {
  try {
    const { data, error } = await supabase
      .from('certifications')
      .select('*')
      .eq('code', code)
      .single();

    if (error) {
      console.error('Erro ao buscar certificação por código:', error);
      return null;
    }

    return data;
  } catch (err) {
    console.error('Erro ao buscar certificação por código:', err);
    return null;
  }
}

/**
 * Obtém os domínios de uma certificação
 * @param {string} certificationId - ID da certificação
 * @returns {Promise<Array>} - Array de domínios
 */
export async function getDomainsByCertification(certificationId) {
  try {
    const { data, error } = await supabase
      .from('domains')
      .select('*')
      .eq('certification_id', certificationId)
      .order('weight', { ascending: false });

    if (error) {
      console.error('Erro ao buscar domínios:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar domínios:', err);
    throw err;
  }
}

/**
 * Obtém uma certificação com seus domínios
 * @param {string} certificationId - ID da certificação
 * @returns {Promise<Object|null>} - Certificação com domínios ou null
 */
export async function getCertificationWithDomains(certificationId) {
  try {
    const { data, error } = await supabase
      .from('certifications')
      .select(`
        *,
        domains (*)
      `)
      .eq('id', certificationId)
      .single();

    if (error) {
      console.error('Erro ao buscar certificação com domínios:', error);
      return null;
    }

    return data;
  } catch (err) {
    console.error('Erro ao buscar certificação com domínios:', err);
    return null;
  }
}

/**
 * Obtém todas as certificações com seus domínios
 * @returns {Promise<Array>} - Array de certificações com domínios
 */
export async function getAllCertificationsWithDomains() {
  try {
    const { data, error } = await supabase
      .from('certifications')
      .select(`
        *,
        domains (*)
      `)
      .order('code');

    if (error) {
      console.error('Erro ao buscar certificações com domínios:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar certificações com domínios:', err);
    throw err;
  }
}

/**
 * Obtém a configuração completa de uma certificação para o Quiz Engine
 * @param {string} certificationId - ID da certificação
 * @returns {Promise<Object|null>} - Configuração completa ou null
 */
export async function getCertificationConfig(certificationId) {
  try {
    const certification = await getCertificationById(certificationId);
    if (!certification) {
      return null;
    }

    const domains = await getDomainsByCertification(certificationId);

    return {
      id: certification.id,
      code: certification.code,
      name: certification.name,
      description: certification.description,
      totalQuestions: certification.total_questions,
      timeLimit: certification.time_limit_seconds,
      timeLimitMinutes: Math.round(certification.time_limit_seconds / 60),
      domains: domains.map(domain => ({
        id: domain.id,
        domainId: domain.domain_id,
        name: domain.name,
        weight: domain.weight
      })),
      examGuideUrl: certification.exam_guide_url,
      prerequisites: certification.prerequisites,
      language: certification.language,
      format: certification.exam_format
    };
  } catch (err) {
    console.error('Erro ao obter configuração de certificação:', err);
    return null;
  }
}

/**
 * Busca certificações por nome ou código
 * @param {string} searchTerm - Termo de busca
 * @returns {Promise<Array>} - Array de certificações
 */
export async function searchCertifications(searchTerm) {
  try {
    const { data, error } = await supabase
      .from('certifications')
      .select('*')
      .or(`code.ilike.%${searchTerm}%,name.ilike.%${searchTerm}%`)
      .order('code');

    if (error) {
      console.error('Erro ao buscar certificações:', error);
      throw error;
    }

    return data || [];
  } catch (err) {
    console.error('Erro ao buscar certificações:', err);
    throw err;
  }
}

/**
 * Obtém o tempo limite de uma certificação
 * @param {string} certificationId - ID da certificação
 * @returns {Promise<number|null>} - Tempo em segundos ou null
 */
export async function getCertificationTimeLimit(certificationId) {
  try {
    const { data, error } = await supabase
      .from('certifications')
      .select('time_limit_seconds')
      .eq('id', certificationId)
      .single();

    if (error) {
      console.error('Erro ao buscar tempo limite:', error);
      return null;
    }

    return data?.time_limit_seconds || null;
  } catch (err) {
    console.error('Erro ao buscar tempo limite:', err);
    return null;
  }
}

/**
 * Obtém a quantidade de questões de uma certificação
 * @param {string} certificationId - ID da certificação
 * @returns {Promise<number|null>} - Quantidade de questões ou null
 */
export async function getCertificationQuestionCount(certificationId) {
  try {
    const { data, error } = await supabase
      .from('certifications')
      .select('total_questions')
      .eq('id', certificationId)
      .single();

    if (error) {
      console.error('Erro ao buscar quantidade de questões:', error);
      return null;
    }

    return data?.total_questions || null;
  } catch (err) {
    console.error('Erro ao buscar quantidade de questões:', err);
    return null;
  }
}

export default {
  getAllCertifications,
  getCertificationById,
  getCertificationByCode,
  getDomainsByCertification,
  getCertificationWithDomains,
  getAllCertificationsWithDomains,
  getCertificationConfig,
  searchCertifications,
  getCertificationTimeLimit,
  getCertificationQuestionCount
};