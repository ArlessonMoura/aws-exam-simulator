// AWS Resources Configuration
// Links oficiais e recursos de estudo da AWS

/**
 * Configuração de recursos AWS
 */
export const AWS_RESOURCES = {
  // Links oficiais
  official: {
    name: 'Links Oficiais',
    icon: 'bi-link-45deg',
    resources: [
      {
        name: 'AWS Certification',
        url: 'https://aws.amazon.com/certification/',
        description: 'Página oficial de certificações AWS'
      },
      {
        name: 'AWS Exam Guides',
        url: 'https://aws.amazon.com/certification/certification-exam-guide/',
        description: 'Guias oficiais dos exames'
      },
      {
        name: 'AWS Skill Builder',
        url: 'https://skillbuilder.aws/',
        description: 'Plataforma de aprendizado AWS'
      },
      {
        name: 'AWS Documentation',
        url: 'https://docs.aws.amazon.com/',
        description: 'Documentação oficial dos serviços'
      },
      {
        name: 'AWS Well-Architected',
        url: 'https://aws.amazon.com/architecture/well-architected/',
        description: 'Framework de arquitetura AWS'
      }
    ]
  },

  // Recursos de estudo
  study: {
    name: 'Recursos de Estudo',
    icon: 'bi-book',
    resources: [
      {
        name: 'AWS Whitepapers',
        url: 'https://aws.amazon.com/whitepapers/',
        description: 'Whitepapers técnicos da AWS'
      },
      {
        name: 'AWS Blog',
        url: 'https://aws.amazon.com/blogs/',
        description: 'Blog oficial da AWS'
      },
      {
        name: 'AWS YouTube Channel',
        url: 'https://www.youtube.com/aws',
        description: 'Canal oficial da AWS no YouTube'
      },
      {
        name: 'AWS Podcast',
        url: 'https://aws.amazon.com/podcasts/',
        description: 'Podcasts oficiais da AWS'
      },
      {
        name: 'AWS re:Play',
        url: 'https://www.youtube.com/playlist?list=PLhr1KZbwXQ5W7Dz7G1jR5G9kF7y5j4kX',
        description: 'Gravações de conferências AWS'
      }
    ]
  },

  // Laboratórios práticos
  labs: {
    name: 'Laboratórios Práticos',
    icon: 'bi-bezier2',
    resources: [
      {
        name: 'AWS Cloud Quest',
        url: 'https://skillbuilder.aws/learn/quest',
        description: 'Jogos de aprendizado interativo'
      },
      {
        name: 'AWS Cloud Quest Cloud Practitioner',
        url: 'https://skillbuilder.aws/learn/quest/39',
        description: 'Jogo para Cloud Practitioner'
      },
      {
        name: 'AWS Cloud Quest Solutions Architect',
        url: 'https://skillbuilder.aws/learn/quest/40',
        description: 'Jogo para Solutions Architect'
      },
      {
        name: 'AWS Hands-on Labs',
        url: 'https://aws.amazon.com/getting-started/hands-on/',
        description: 'Laboratórios práticos'
      },
      {
        name: 'AWS Workshops',
        url: 'https://workshops.aws/',
        description: 'Workshops interativos'
      }
    ]
  },

  // Comunidade
  community: {
    name: 'Comunidade',
    icon: 'bi-people',
    resources: [
      {
        name: 'AWS re:Post',
        url: 'https://repost.aws/',
        description: 'Fórum da comunidade AWS'
      },
      {
        name: 'AWS Community Builders',
        url: 'https://aws.amazon.com/community/community-builders/',
        description: 'Programa de construtores da comunidade'
      },
      {
        name: 'AWS User Groups',
        url: 'https://aws.amazon.com/community/user-groups/',
        description: 'Grupos de usuários AWS'
      },
      {
        name: 'AWS DevOps',
        url: 'https://aws.amazon.com/devops/',
        description: 'Recursos de DevOps'
      },
      {
        name: 'AWS Forums',
        url: 'https://forums.aws.amazon.com/',
        description: 'Fóruns de discussão'
      }
    ]
  },

  // Ferramentas
  tools: {
    name: 'Ferramentas',
    icon: 'bi-tools',
    resources: [
      {
        name: 'AWS Pricing Calculator',
        url: 'https://calculator.aws/',
        description: 'Calculadora de preços AWS'
      },
      {
        name: 'AWS TCO Calculator',
        url: 'https://aws.amazon.com/tco-calculator/',
        description: 'Calculadora de TCO'
      },
      {
        name: 'AWS Architecture Center',
        url: 'https://aws.amazon.com/architecture/',
        description: 'Centro de arquitetura'
      },
      {
        name: 'AWS Infrastructure',
        url: 'https://aws.amazon.com/architecture/icons/',
        description: 'Ícones de infraestrutura AWS'
      },
      {
        name: 'AWS Diagram',
        url: 'https://diagrams.aws/',
        description: 'Ferramenta de diagramas AWS'
      }
    ]
  },

  // Recursos por certificação
  certifications: {
    'AIF-C01': {
      name: 'AI Practitioner',
      resources: [
        {
          name: 'AI Practitioner Exam Guide',
          url: 'https://aws.amazon.com/certification/certified-ai-practitioner/',
          description: 'Guia oficial do exame'
        },
        {
          name: 'Machine Learning on AWS',
          url: 'https://aws.amazon.com/machine-learning/',
          description: 'Serviços de ML da AWS'
        },
        {
          name: 'Generative AI on AWS',
          url: 'https://aws.amazon.com/generative-ai/',
          description: 'IA generativa na AWS'
        }
      ]
    },
    'CLF-C02': {
      name: 'Cloud Practitioner',
      resources: [
        {
          name: 'Cloud Practitioner Exam Guide',
          url: 'https://aws.amazon.com/certification/cloud-practitioner/',
          description: 'Guia oficial do exame'
        },
        {
          name: 'Cloud Essentials',
          url: 'https://aws.amazon.com/training/cloud-practitioner-essentials/',
          description: 'Essenciais de Cloud'
        },
        {
          name: 'AWS Cloud Overview',
          url: 'https://aws.amazon.com/what-is-cloud/',
          description: 'Visão geral da AWS Cloud'
        }
      ]
    },
    'SAA-C03': {
      name: 'Solutions Architect',
      resources: [
        {
          name: 'Solutions Architect Exam Guide',
          url: 'https://aws.amazon.com/certification/solutions-architect-associate/',
          description: 'Guia oficial do exame'
        },
        {
          name: 'Well-Architected Framework',
          url: 'https://aws.amazon.com/architecture/well-architected/',
          description: 'Framework Well-Architected'
        },
        {
          name: 'Architecture Blog',
          url: 'https://aws.amazon.com/blogs/architecture/',
          description: 'Blog de arquitetura'
        }
      ]
    },
    'DVA-C02': {
      name: 'Developer',
      resources: [
        {
          name: 'Developer Exam Guide',
          url: 'https://aws.amazon.com/certification/developer-associate/',
          description: 'Guia oficial do exame'
        },
        {
          name: 'Developer Tools',
          url: 'https://aws.amazon.com/developer/tools/',
          description: 'Ferramentas de desenvolvimento'
        },
        {
          name: 'Compute Blog',
          url: 'https://aws.amazon.com/blogs/compute/',
          description: 'Blog de computação'
        }
      ]
    },
    'SOA-C02': {
      name: 'SysOps Administrator',
      resources: [
        {
          name: 'SysOps Exam Guide',
          url: 'https://aws.amazon.com/certification/sysops-administrator-associate/',
          description: 'Guia oficial do exame'
        },
        {
          name: 'Operations Blog',
          url: 'https://aws.amazon.com/blogs/ops/',
          description: 'Blog de operações'
        },
        {
          name: 'AWS Management Console',
          url: 'https://console.aws.amazon.com/',
          description: 'Console de gerenciamento'
        }
      ]
    }
  }
};

/**
 * Obtém todos os recursos gerais
 * @returns {Array} - Array de categorias de recursos
 */
export function getAllGeneralResources() {
  return [
    AWS_RESOURCES.official,
    AWS_RESOURCES.study,
    AWS_RESOURCES.labs,
    AWS_RESOURCES.community,
    AWS_RESOURCES.tools
  ];
}

/**
 * Obtém recursos de uma certificação específica
 * @param {string} certificationCode - Código da certificação
 * @returns {Object|null} - Recursos da certificação ou null
 */
export function getCertificationResources(certificationCode) {
  return AWS_RESOURCES.certifications[certificationCode] || null;
}

/**
 * Obtém todos os recursos (gerais + certificação)
 * @param {string} certificationCode - Código da certificação (opcional)
 * @returns {Array} - Array de categorias de recursos
 */
export function getAllResources(certificationCode = null) {
  const general = getAllGeneralResources();

  if (certificationCode) {
    const certResources = getCertificationResources(certificationCode);
    if (certResources) {
      return [...general, certResources];
    }
  }

  return general;
}

/**
 * Busca recursos por nome
 * @param {string} searchTerm - Termo de busca
 * @returns {Array} - Array de recursos encontrados
 */
export function searchResources(searchTerm) {
  const results = [];
  const term = searchTerm.toLowerCase();

  Object.values(AWS_RESOURCES).forEach(category => {
    if (category.resources) {
      category.resources.forEach(resource => {
        if (
          resource.name.toLowerCase().includes(term) ||
          resource.description.toLowerCase().includes(term)
        ) {
          results.push({
            ...resource,
            category: category.name
          });
        }
      });
    }
  });

  return results;
}

export default AWS_RESOURCES;