// AWS Certifications Configuration
// Dados oficiais das certificações AWS baseados nos Exam Guides atuais

/**
 * Configuração das certificações AWS
 * Informações baseadas nos Exam Guides oficiais da AWS
 */
export const AWS_CERTIFICATIONS = [
  {
    id: 'aif-c01',
    name: 'AWS Certified AI Practitioner',
    code: 'AIF-C01',
    description: 'Valida conhecimento fundamental de conceitos de IA e aprendizado de máquina na nuvem AWS.',
    totalQuestions: 65,
    timeLimit: 5400, // 90 minutos em segundos
    domains: [
      {
        id: 'machine-learning',
        name: 'Machine Learning on AWS',
        weight: 20
      },
      {
        id: 'ai-services',
        name: 'AI Services and Their Use Cases',
        weight: 20
      },
      {
        id: 'generative-ai',
        name: 'Generative AI on AWS',
        weight: 25
      },
      {
        id: 'security-governance',
        name: 'Security, Compliance, and Governance for AI',
        weight: 20
      },
      {
        id: 'ai-lifecycle',
        name: 'AI Lifecycle Management',
        weight: 15
      }
    ],
    examGuideUrl: 'https://aws.amazon.com/certification/certified-ai-practitioner/',
    prerequisites: [
      'Conhecimento básico de TI',
      'Compreensão de conceitos de nuvem',
      'No pré-requisitos técnicos específicos'
    ],
    language: 'Inglês',
    format: 'Multiple choice'
  },
  {
    id: 'clf-c02',
    name: 'AWS Certified Cloud Practitioner',
    code: 'CLF-C02',
    description: 'Valida compreensão geral dos serviços de nuvem AWS, terminologia básica e conceitos de segurança.',
    totalQuestions: 65,
    timeLimit: 5400, // 90 minutos em segundos
    domains: [
      {
        id: 'cloud-concepts',
        name: 'Cloud Concepts',
        weight: 28
      },
      {
        id: 'security-compliance',
        name: 'Security and Compliance',
        weight: 24
      },
      {
        id: 'technology',
        name: 'Technology',
        weight: 34
      },
      {
        id: 'billing-pricing',
        name: 'Billing and Pricing',
        weight: 14
      }
    ],
    examGuideUrl: 'https://aws.amazon.com/certification/cloud-practitioner/',
    prerequisites: [
      '6 meses de experiência com AWS Cloud',
      'Compreensão de conceitos básicos de TI'
    ],
    language: 'Inglês',
    format: 'Multiple choice'
  },
  {
    id: 'saa-c03',
    name: 'AWS Certified Solutions Architect – Associate',
    code: 'SAA-C03',
    description: 'Valida conhecimento em projetar arquiteturas distribuídas e soluções seguras e robustas na AWS.',
    totalQuestions: 75,
    timeLimit: 7800, // 130 minutos em segundos
    domains: [
      {
        id: 'design',
        name: 'Design Resilient Architectures',
        weight: 30
      },
      {
        id: 'high-performing',
        name: 'Design High-Performing Architectures',
        weight: 26
      },
      {
        id: 'secure-applications',
        name: 'Design Secure Applications',
        weight: 24
      },
      {
        id: 'cost-optimized',
        name: 'Design Cost-Optimized Architectures',
        weight: 12
      },
      {
        id: 'operational-excellence',
        name: 'Operational Excellence',
        weight: 8
      }
    ],
    examGuideUrl: 'https://aws.amazon.com/certification/solutions-architect-associate/',
    prerequisites: [
      '1 ano de experiência em projetar soluções AWS',
      'Conhecimento de todos os serviços AWS',
      'Capacidade de recomendar serviços baseados em requisitos'
    ],
    language: 'Inglês',
    format: 'Multiple choice e Multiple response'
  },
  {
    id: 'dva-c02',
    name: 'AWS Certified Developer – Associate',
    code: 'DVA-C02',
    description: 'Valida conhecimento em desenvolver e manter aplicações AWS usando ferramentas e tecnologias baseadas em padrões de arquitetura.',
    totalQuestions: 75,
    timeLimit: 7800, // 130 minutos em segundos
    domains: [
      {
        id: 'development',
        name: 'Deployment',
        weight: 22
      },
      {
        id: 'security',
        name: 'Security',
        weight: 18
      },
      {
        id: 'troubleshooting',
        name: 'Troubleshooting & Optimization',
        weight: 20
      }
    ],
    examGuideUrl: 'https://aws.amazon.com/certification/developer-associate/',
    prerequisites: [
      '1 ano de experiência em desenvolvimento ou suporte a aplicações AWS',
      'Conhecimento em pelo menos uma linguagem de programação'
    ],
    language: 'Inglês',
    format: 'Multiple choice e Multiple response'
  },
  {
    id: 'soa-c02',
    name: 'AWS Certified SysOps Administrator – Associate',
    code: 'SOA-C02',
    description: 'Valida conhecimento em gerenciar, operar e solucionar problemas em sistemas operacionais e aplicações na AWS.',
    totalQuestions: 75,
    timeLimit: 7800, // 130 minutos em segundos
    domains: [
      {
        id: 'monitoring',
        name: 'Monitoring and Logging',
        weight: 22
      },
      {
        id: 'reliability',
        name: 'Reliability and Business Continuity',
        weight: 16
      },
      {
        id: 'deployment',
        name: 'Deployment, Provisioning, and Automation',
        weight: 18
      },
      {
        id: 'security',
        name: 'Security and Compliance',
        weight: 18
      },
      {
        id: 'troubleshooting',
        name: 'Troubleshooting and Incident Response',
        weight: 26
      }
    ],
    examGuideUrl: 'https://aws.amazon.com/certification/sysops-administrator-associate/',
    prerequisites: [
      '1 ano de experiência em operações ou suporte técnico AWS',
      'Capacidade de deploy, gerenciar e operar aplicações na AWS'
    ],
    language: 'Inglês',
    format: 'Multiple choice e Multiple response'
  },
  {
    id: 'db-c02',
    name: 'AWS Certified Database – Specialty',
    code: 'DBS-C02',
    description: 'Valida conhecimento em projetar, implementar e gerenciar bancos de dados otimizados na AWS.',
    totalQuestions: 65,
    timeLimit: 5400, // 90 minutos em segundos
    domains: [
      {
        id: 'workload',
        name: 'Workload-Specific Database Design',
        weight: 20
      },
      {
        id: 'deployment',
        name: 'Deployment and Migration',
        weight: 18
      },
      {
        id: 'management',
        name: 'Management and Monitoring',
        weight: 12
      },
      {
        id: 'security',
        name: 'Security and Compliance',
        weight: 18
      },
      {
        id: 'troubleshooting',
        name: 'Troubleshooting and Optimization',
        weight: 18
      },
      {
        id: 'connectivity',
        name: 'Database Connectivity',
        weight: 14
      }
    ],
    examGuideUrl: 'https://aws.amazon.com/certification/database-specialty/',
    prerequisites: [
      'Recomendada 5 anos de experiência em tecnologias de banco de dados',
      'Conhecimento em design de banco de dados relacional e NoSQL'
    ],
    language: 'Inglês',
    format: 'Multiple choice e Multiple response'
  },
  {
    id: 'cfn-c02',
    name: 'AWS Certified Advanced Networking – Specialty',
    code: 'CFN-C02',
    description: 'Valida conhecimento em projetar e implementar arquiteturas de rede híbridas baseadas em AWS.',
    totalQuestions: 75,
    timeLimit: 7800, // 130 minutos em segundos
    domains: [
      {
        id: 'network-design',
        name: 'Network Design',
        weight: 25
      },
      {
        id: 'hybrid-network',
        name: 'Hybrid Network Architecture',
        weight: 24
      },
      {
        id: 'network-security',
        name: 'Network Security',
        weight: 26
      },
      {
        id: 'network-optimization',
        name: 'Network Optimization',
        weight: 13
      },
      {
        id: 'automation',
        name: 'Network Automation',
        weight: 12
      }
    ],
    examGuideUrl: 'https://aws.amazon.com/certification/advanced-networking-specialty/',
    prerequisites: [
      'Recomendada 5 anos de experiência em arquitetura de rede',
      'Conhecimento profundo de arquitetura de rede híbrida e multicloud'
    ],
    language: 'Inglês',
    format: 'Multiple choice e Multiple response'
  },
  {
    id: 'mls-c01',
    name: 'AWS Certified Machine Learning – Specialty',
    code: 'MLS-C01',
    description: 'Valida conhecimento em projetar, implementar, implantar e manter soluções de aprendizado de máquina na AWS.',
    totalQuestions: 75,
    timeLimit: 7800, // 130 minutos em segundos
    domains: [
      {
        id: 'data-engineering',
        name: 'Data Engineering',
        weight: 20
      },
      {
        id: 'exploratory-data',
        name: 'Exploratory Data Analysis',
        weight: 24
      },
      {
        id: 'modeling',
        name: 'Modeling',
        weight: 36
      },
      {
        id: 'ml-implementation',
        name: 'Machine Learning Implementation and Operations',
        weight: 20
      }
    ],
    examGuideUrl: 'https://aws.amazon.com/certification/machine-learning-specialty/',
    prerequisites: [
      'Recomendada 2 anos de experiência em desenvolvimento de ML',
      'Experiência em ou mais uma linguagem de programação'
    ],
    language: 'Inglês',
    format: 'Multiple choice e Multiple response'
  },
  {
    id: 'sca-c02',
    name: 'AWS Certified Security – Specialty',
    code: 'SCS-C02',
    description: 'Valida conhecimento em projetar e implementar soluções de segurança na AWS.',
    totalQuestions: 75,
    timeLimit: 7800, // 130 minutos em segundos
    domains: [
      {
        id: 'incident-response',
        name: 'Incident Response',
        weight: 26
      },
      {
        id: 'logging-monitoring',
        name: 'Logging and Monitoring',
        weight: 20
      },
      {
        id: 'infrastructure',
        name: 'Infrastructure Security',
        weight: 20
      },
      {
        id: 'identity-access',
        name: 'Identity and Access Management',
        weight: 16
      },
      {
        id: 'data-protection',
        name: 'Data Protection',
        weight: 18
      }
    ],
    examGuideUrl: 'https://aws.amazon.com/certification/security-specialty/',
    prerequisites: [
      'Recomendada 5 anos de experiência em segurança de TI',
      'Conhecimento em implementação de controles de segurança'
    ],
    language: 'Inglês',
    format: 'Multiple choice e Multiple response'
  }
];

/**
 * Função para obter certificação por ID
 * @param {string} id - ID da certificação
 * @returns {Object|null} - Certificação ou null
 */
export function getCertificationById(id) {
  return AWS_CERTIFICATIONS.find(cert => cert.id === id) || null;
}

/**
 * Função para obter certificação por código
 * @param {string} code - Código do exame
 * @returns {Object|null} - Certificação ou null
 */
export function getCertificationByCode(code) {
  return AWS_CERTIFICATIONS.find(cert => cert.code === code) || null;
}

/**
 * Função para obter todas as certificações
 * @returns {Array} - Array de certificações
 */
export function getAllCertifications() {
  return [...AWS_CERTIFICATIONS];
}

/**
 * Função para obter domínios de uma certificação
 * @param {string} certificationId - ID da certificação
 * @returns {Array|null} - Array de domínios ou null
 */
export function getDomainsByCertification(certificationId) {
  const cert = getCertificationById(certificationId);
  return cert ? cert.domains : null;
}

/**
 * Função para obter configuração completa de uma certificação
 * @param {string} certificationId - ID da certificação
 * @returns {Object|null} - Configuração completa ou null
 */
export function getCertificationConfig(certificationId) {
  const cert = getCertificationById(certificationId);
  if (!cert) {
    return null;
  }

  return {
    id: cert.id,
    name: cert.name,
    code: cert.code,
    description: cert.description,
    totalQuestions: cert.totalQuestions,
    timeLimit: cert.timeLimit,
    timeLimitMinutes: Math.round(cert.timeLimit / 60),
    domains: cert.domains,
    examGuideUrl: cert.examGuideUrl,
    prerequisites: cert.prerequisites,
    language: cert.language,
    format: cert.format
  };
}

/**
 * Função para obter tempos de exame padrão
 * @returns {Object} - Mapeamento de certificação -> tempo em segundos
 */
export function getExamTimeLimits() {
  const timeLimits = {};
  AWS_CERTIFICATIONS.forEach(cert => {
    timeLimits[cert.id] = cert.timeLimit;
  });
  return timeLimits;
}

/**
 * Função para obter quantidades de questões padrão
 * @returns {Object} - Mapeamento de certificação -> quantidade
 */
export function getExamQuestionCounts() {
  const questionCounts = {};
  AWS_CERTIFICATIONS.forEach(cert => {
    questionCounts[cert.id] = cert.totalQuestions;
  });
  return questionCounts;
}

/**
 * Função para verificar se uma quantidade de questões é suficiente para o modo simulado
 * @param {string} certificationId - ID da certificação
 * @param {number} questionCount - Quantidade de questões disponíveis
 * @returns {Object} - { sufficient: boolean, required: number, message: string }
 */
export function validateQuestionCountForExam(certificationId, questionCount) {
  const config = getCertificationConfig(certificationId);
  if (!config) {
    return {
      sufficient: false,
      required: 0,
      message: 'Certificação não encontrada'
    };
  }

  const required = config.totalQuestions;
  const sufficient = questionCount >= required;

  return {
    sufficient,
    required,
    message: sufficient
      ? `Quantidade suficiente (${questionCount} >= ${required})`
      : `Quantidade insuficiente. O exame requer ${required} questões, mas apenas ${questionCount} estão disponíveis.`
  };
}