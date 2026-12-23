// Dashboard Service
// Serviço para calcular estatísticas e métricas do dashboard

import {
  getUserExamResults,
  getUserExamStats,
  getRecentResults as fetchRecentResults,
  getResultsByCertification
} from '../repositories/resultRepository.js';
import { getAllCertifications } from '../repositories/certificationRepository.js';

/**
 * Classe para gerenciar o serviço de dashboard
 */
export class DashboardService {
  constructor() {
    this.currentUser = null;
    this.stats = null;
    this.resultsByCertification = [];
    this.recentResults = [];
    this.allCertifications = [];
  }

  /**
   * Inicializa o serviço de dashboard
   * @param {Object} user - Usuário atual
   */
  async initialize(user) {
    this.currentUser = user;

    if (!user) {
      return;
    }

    await this.loadData();
  }

  /**
   * Carrega todos os dados do dashboard
   */
  async loadData() {
    try {
      const [stats, resultsByCertification, recentResults, certifications] = await Promise.all([
        getUserExamStats(this.currentUser.id),
        getResultsByCertification(this.currentUser.id),
        fetchRecentResults(this.currentUser.id, 10),
        getAllCertifications()
      ]);
      this.stats = stats;
      this.resultsByCertification = resultsByCertification;
      this.recentResults = recentResults;
      this.allCertifications = certifications;

      console.log('Dashboard data loaded');
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
      throw error;
    }
  }

  /**
   * Obtém estatísticas gerais
   * @returns {Object} - Estatísticas gerais
   */
  getGeneralStats() {
    if (!this.stats) {
      return this.getEmptyStats();
    }

    return {
      totalAttempts: this.stats.totalAttempts,
      averageScore: this.stats.averageScore,
      bestScore: this.stats.bestScore,
      worstScore: this.stats.worstScore,
      averageTime: this.stats.averageTime,
      totalCorrect: this.stats.totalCorrect,
      totalQuestions: this.stats.totalQuestions,
      passRate: this.stats.passRate
    };
  }

  /**
   * Obtém estatísticas vazias
   * @returns {Object} - Estatísticas vazias
   */
  getEmptyStats() {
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

  /**
   * Obtém desempenho por certificação
   * @returns {Array} - Array de desempenho por certificação
   */
  getPerformanceByCertification() {
    return this.resultsByCertification.map(group => ({
      certification: group.certification,
      totalAttempts: group.totalAttempts,
      bestScore: group.bestScore,
      averageScore: group.averageScore,
      lastAttempt: group.attempts[0]?.submitted_at || null,
      isPassing: group.bestScore >= 70,
      progress: this.calculateProgress(group.certification.code, group.bestScore)
    }));
  }

  getRecentResults() {
    return this.recentResults;
  }

  /**
   * Calcula progresso para uma certificação
   * @param {string} certificationCode - Código da certificação
   * @param {number} score - Pontuação atual
   * @returns {Object} - Progresso calculado
   */
  calculateProgress(certificationCode, score) {
    // AWS geralmente exige 70% para aprovação
    const passingScore = 70;
    const progress = Math.min((score / passingScore) * 100, 100);

    return {
      current: score,
      target: passingScore,
      percentage: progress,
      isPassing: score >= passingScore
    };
  }

  /**
   * Obtém resumo de todas as certificações
   * @returns {Array} - Array de resumos
   */
  getAllCertificationsSummary() {
    return this.allCertifications.map(cert => {
      const resultGroup = this.resultsByCertification.find(
        group => group.certification.id === cert.id
      );

      if (resultGroup) {
        return {
          certification: cert,
          hasAttempts: true,
          totalAttempts: resultGroup.totalAttempts,
          bestScore: resultGroup.bestScore,
          averageScore: resultGroup.averageScore,
          isPassing: resultGroup.bestScore >= 70,
          lastAttempt: resultGroup.attempts[0]?.submitted_at || null
        };
      } else {
        return {
          certification: cert,
          hasAttempts: false,
          totalAttempts: 0,
          bestScore: 0,
          averageScore: 0,
          isPassing: false,
          lastAttempt: null
        };
      }
    });
  }

  /**
   * Obtém certificações em progresso
   * @returns {Array} - Array de certificações em progresso
   */
  getCertificationsInProgress() {
    return this.getAllCertificationsSummary().filter(
      cert => cert.hasAttempts && !cert.isPassing
    );
  }

  /**
   * Obtém certificações concluídas
   * @returns {Array} - Array de certificações concluídas
   */
  getCompletedCertifications() {
    return this.getAllCertificationsSummary().filter(
      cert => cert.hasAttempts && cert.isPassing
    );
  }

  /**
   * Obtém certificações não iniciadas
   * @returns {Array} - Array de certificações não iniciadas
   */
  getNotStartedCertifications() {
    return this.getAllCertificationsSummary().filter(
      cert => !cert.hasAttempts
    );
  }

  /**
   * Obtém tendência de desempenho
   * @param {string} certificationId - ID da certificação (opcional)
   * @returns {Object} - Tendência de desempenho
   */
  async getPerformanceTrend(certificationId = null) {
    try {
      const results = await getUserExamResults(this.currentUser.id, {
        certificationId,
        limit: 10
      });

      if (results.length < 2) {
        return {
          trend: 'insufficient_data',
          improvement: 0,
          direction: 'neutral'
        };
      }

      // Calcula tendência baseada nos últimos 3 resultados
      const recentResults = results.slice(0, 3);
      const scores = recentResults.map(r => r.score);
      const latest = scores[0];
      const previous = scores[1];

      const improvement = latest - previous;
      const direction = improvement > 0 ? 'improving' : improvement < 0 ? 'declining' : 'stable';

      return {
        trend: direction,
        improvement,
        direction,
        latestScore: latest,
        previousScore: previous,
        scores: scores
      };
    } catch (error) {
      console.error('Erro ao calcular tendência:', error);
      return {
        trend: 'error',
        improvement: 0,
        direction: 'neutral'
      };
    }
  }

  /**
   * Obtém estatísticas de tempo
   * @returns {Object} - Estatísticas de tempo
   */
  getTimeStats() {
    if (!this.stats) {
      return {
        averageTime: 0,
        averageTimeFormatted: '0 min',
        totalTime: 0,
        totalTimeFormatted: '0 min'
      };
    }

    const averageTimeMinutes = Math.round(this.stats.averageTime / 60);
    const totalTimeMinutes = Math.round((this.stats.averageTime * this.stats.totalAttempts) / 60);

    return {
      averageTime: this.stats.averageTime,
      averageTimeFormatted: `${averageTimeMinutes} min`,
      totalTime: this.stats.averageTime * this.stats.totalAttempts,
      totalTimeFormatted: `${totalTimeMinutes} min`
    };
  }

  /**
   * Obtém resumo de acertos por tipo de questão
   * @returns {Object} - Resumo de acertos
   */
  getAccuracyByType() {
    // Em uma implementação completa, isso analisaria os tipos de questões
    // Por enquanto, retorna um resumo geral
    if (!this.stats) {
      return {
        overall: 0,
        single: 0,
        multiple: 0
      };
    }

    const overall = this.stats.totalQuestions > 0
      ? (this.stats.totalCorrect / this.stats.totalQuestions) * 100
      : 0;

    return {
      overall,
      single: overall, // Placeholder
      multiple: overall // Placeholder
    };
  }

  /**
   * Obtém recomendações de estudo
   * @returns {Array} - Array de recomendações
   */
  getStudyRecommendations() {
    const recommendations = [];

    if (!this.stats || this.stats.totalAttempts === 0) {
      recommendations.push({
        type: 'info',
        message: 'Comece fazendo um simulado para obter recomendações personalizadas.'
      });
      return recommendations;
    }

    // Recomendação baseada na pontuação média
    if (this.stats.averageScore < 50) {
      recommendations.push({
        type: 'warning',
        message: 'Sua pontuação média está abaixo de 50%. Revise os fundamentos antes de continuar.'
      });
    } else if (this.stats.averageScore < 70) {
      recommendations.push({
        type: 'info',
        message: 'Você está próximo da aprovação! Continue praticando.'
      });
    } else {
      recommendations.push({
        type: 'success',
        message: 'Parabéns! Você está acima da média de aprovação.'
      });
    }

    // Recomendação baseada na taxa de aprovação
    if (this.stats.passRate < 50 && this.stats.totalAttempts >= 3) {
      recommendations.push({
        type: 'warning',
        message: 'Sua taxa de aprovação está baixa. Considere revisar os domínios com mais dificuldade.'
      });
    }

    // Recomendação baseada no tempo
    if (this.stats.averageTime > 3600) { // Mais de 1 hora
      recommendations.push({
        type: 'info',
        message: 'Seu tempo médio está alto. Pratique gerenciamento de tempo.'
      });
    }

    return recommendations;
  }

  /**
   * Recarrega os dados
   */
  async reload() {
    await this.loadData();
  }

  /**
   * Limpa os dados
   */
  clear() {
    this.currentUser = null;
    this.stats = null;
    this.resultsByCertification = [];
    this.recentResults = [];
    this.allCertifications = [];
  }
}

export default DashboardService;