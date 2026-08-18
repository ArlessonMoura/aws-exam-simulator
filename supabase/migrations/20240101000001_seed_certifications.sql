-- Migration: Seed initial certifications and domains
-- This migration inserts the initial AWS certifications and their domains

-- Insert AWS Certified AI Practitioner (AIF-C01)
INSERT INTO certifications (code, name, description, total_questions, time_limit_seconds, exam_guide_url, prerequisites, language, exam_format) VALUES
('AIF-C01', 'AWS Certified AI Practitioner', 'Valida conhecimento fundamental de conceitos de IA e aprendizado de máquina na nuvem AWS.', 65, 5400, 'https://aws.amazon.com/certification/certified-ai-practitioner/', ARRAY['Conhecimento básico de IT', 'Compreensão de conceitos de nuvem', 'Sem pré-requisitos técnicos específicos'], 'Inglês', 'Multiple choice')
ON CONFLICT (code) DO NOTHING;

-- Insert AWS Certified Cloud Practitioner (CLF-C02)
INSERT INTO certifications (code, name, description, total_questions, time_limit_seconds, exam_guide_url, prerequisites, language, exam_format) VALUES
('CLF-C02', 'AWS Certified Cloud Practitioner', 'Valida compreensão geral dos serviços de nuvem AWS, terminologia básica e conceitos de segurança.', 65, 5400, 'https://aws.amazon.com/certification/cloud-practitioner/', ARRAY['6 meses de experiência com AWS Cloud', 'Compreensão de conceitos básicos de IT'], 'Inglês', 'Multiple choice')
ON CONFLICT (code) DO NOTHING;

-- Insert AWS Certified Solutions Architect – Associate (SAA-C03)
INSERT INTO certifications (code, name, description, total_questions, time_limit_seconds, exam_guide_url, prerequisites, language, exam_format) VALUES
('SAA-C03', 'AWS Certified Solutions Architect – Associate', 'Valida conhecimento em projetar arquiteturas distribuídas e soluções seguras e robustas na AWS.', 75, 7800, 'https://aws.amazon.com/certification/solutions-architect-associate/', ARRAY['1 ano de experiência em projetar soluções AWS', 'Conhecimento de todos os serviços AWS', 'Capacidade de recomendar serviços baseados em requisitos'], 'Inglês', 'Multiple choice e Multiple response')
ON CONFLICT (code) DO NOTHING;

-- Insert AWS Certified Developer – Associate (DVA-C02)
INSERT INTO certifications (code, name, description, total_questions, time_limit_seconds, exam_guide_url, prerequisites, language, exam_format) VALUES
('DVA-C02', 'AWS Certified Developer – Associate', 'Valida conhecimento em desenvolver e manter aplicações AWS usando ferramentas e tecnologias baseadas em padrões de arquitetura.', 75, 7800, 'https://aws.amazon.com/certification/developer-associate/', ARRAY['1 ano de experiência em desenvolvimento ou suporte a aplicações AWS', 'Conhecimento em pelo menos uma linguagem de programação'], 'Inglês', 'Multiple choice e Multiple response')
ON CONFLICT (code) DO NOTHING;

-- Insert AWS Certified SysOps Administrator – Associate (SOA-C02)
INSERT INTO certifications (code, name, description, total_questions, time_limit_seconds, exam_guide_url, prerequisites, language, exam_format) VALUES
('SOA-C02', 'AWS Certified SysOps Administrator – Associate', 'Valida conhecimento em gerenciar, operar e solucionar problemas em sistemas operacionais e aplicações na AWS.', 75, 7800, 'https://aws.amazon.com/certification/sysops-administrator-associate/', ARRAY['1 ano de experiência em operações ou suporte técnico AWS', 'Capacidade de deploy, gerenciar e operar aplicações na AWS'], 'Inglês', 'Multiple choice e Multiple response')
ON CONFLICT (code) DO NOTHING;

-- Insert AWS Certified Database – Specialty (DBS-C02)
INSERT INTO certifications (code, name, description, total_questions, time_limit_seconds, exam_guide_url, prerequisites, language, exam_format) VALUES
('DBS-C02', 'AWS Certified Database – Specialty', 'Valida conhecimento em projetar, implementar e gerenciar bancos de dados otimizados na AWS.', 65, 5400, 'https://aws.amazon.com/certification/database-specialty/', ARRAY['Recomendada 5 anos de experiência em tecnologias de banco de dados', 'Conhecimento em design de banco de dados relacional e NoSQL'], 'Inglês', 'Multiple choice e Multiple response')
ON CONFLICT (code) DO NOTHING;

-- Insert AWS Certified Advanced Networking – Specialty (CFN-C02)
INSERT INTO certifications (code, name, description, total_questions, time_limit_seconds, exam_guide_url, prerequisites, language, exam_format) VALUES
('CFN-C02', 'AWS Certified Advanced Networking – Specialty', 'Valida conhecimento em projetar e implementar arquiteturas de rede híbridas baseadas em AWS.', 75, 7800, 'https://aws.amazon.com/certification/advanced-networking-specialty/', ARRAY['Recomendada 5 anos de experiência em arquitetura de rede', 'Conhecimento profundo de arquitetura de rede híbrida e multicloud'], 'Inglês', 'Multiple choice e Multiple response')
ON CONFLICT (code) DO NOTHING;

-- Insert AWS Certified Machine Learning – Specialty (MLS-C01)
INSERT INTO certifications (code, name, description, total_questions, time_limit_seconds, exam_guide_url, prerequisites, language, exam_format) VALUES
('MLS-C01', 'AWS Certified Machine Learning – Specialty', 'Valida conhecimento em projetar, implementar, implantar e manter soluções de aprendizado de máquina na AWS.', 75, 7800, 'https://aws.amazon.com/certification/machine-learning-specialty/', ARRAY['Recomendada 2 anos de experiência em desenvolvimento de ML', 'Experiência em ou mais uma linguagem de programação'], 'Inglês', 'Multiple choice e Multiple response')
ON CONFLICT (code) DO NOTHING;

-- Insert AWS Certified Security – Specialty (SCS-C02)
INSERT INTO certifications (code, name, description, total_questions, time_limit_seconds, exam_guide_url, prerequisites, language, exam_format) VALUES
('SCS-C02', 'AWS Certified Security – Specialty', 'Valida conhecimento em projetar e implementar soluções de segurança na AWS.', 75, 7800, 'https://aws.amazon.com/certification/security-specialty/', ARRAY['Recomendada 5 anos de experiência em segurança de IT', 'Conhecimento em implementação de controles de segurança'], 'Inglês', 'Multiple choice e Multiple response')
ON CONFLICT (code) DO NOTHING;

-- Insert domains for AIF-C01
INSERT INTO domains (certification_id, domain_id, name, weight) VALUES
((SELECT id FROM certifications WHERE code = 'AIF-C01'), 'machine-learning', 'Machine Learning on AWS', 20),
((SELECT id FROM certifications WHERE code = 'AIF-C01'), 'ai-services', 'AI Services and Their Use Cases', 20),
((SELECT id FROM certifications WHERE code = 'AIF-C01'), 'generative-ai', 'Generative AI on AWS', 25),
((SELECT id FROM certifications WHERE code = 'AIF-C01'), 'security-governance', 'Security, Compliance, and Governance for AI', 20),
((SELECT id FROM certifications WHERE code = 'AIF-C01'), 'ai-lifecycle', 'AI Lifecycle Management', 15)
ON CONFLICT (certification_id, domain_id) DO NOTHING;

-- Insert domains for CLF-C02
INSERT INTO domains (certification_id, domain_id, name, weight) VALUES
((SELECT id FROM certifications WHERE code = 'CLF-C02'), 'cloud-concepts', 'Cloud Concepts', 28),
((SELECT id FROM certifications WHERE code = 'CLF-C02'), 'security-compliance', 'Security and Compliance', 24),
((SELECT id FROM certifications WHERE code = 'CLF-C02'), 'technology', 'Technology', 34),
((SELECT id FROM certifications WHERE code = 'CLF-C02'), 'billing-pricing', 'Billing and Pricing', 14)
ON CONFLICT (certification_id, domain_id) DO NOTHING;

-- Insert domains for SAA-C03
INSERT INTO domains (certification_id, domain_id, name, weight) VALUES
((SELECT id FROM certifications WHERE code = 'SAA-C03'), 'design', 'Design Resilient Architectures', 30),
((SELECT id FROM certifications WHERE code = 'SAA-C03'), 'high-performing', 'Design High-Performing Architectures', 26),
((SELECT id FROM certifications WHERE code = 'SAA-C03'), 'secure-applications', 'Design Secure Applications', 24),
((SELECT id FROM certifications WHERE code = 'SAA-C03'), 'cost-optimized', 'Design Cost-Optimized Architectures', 12),
((SELECT id FROM certifications WHERE code = 'SAA-C03'), 'operational-excellence', 'Operational Excellence', 8)
ON CONFLICT (certification_id, domain_id) DO NOTHING;

-- Insert domains for DVA-C02
INSERT INTO domains (certification_id, domain_id, name, weight) VALUES
((SELECT id FROM certifications WHERE code = 'DVA-C02'), 'development', 'Deployment', 22),
((SELECT id FROM certifications WHERE code = 'DVA-C02'), 'security', 'Security', 18),
((SELECT id FROM certifications WHERE code = 'DVA-C02'), 'troubleshooting', 'Troubleshooting & Optimization', 20)
ON CONFLICT (certification_id, domain_id) DO NOTHING;

-- Insert domains for SOA-C02
INSERT INTO domains (certification_id, domain_id, name, weight) VALUES
((SELECT id FROM certifications WHERE code = 'SOA-C02'), 'monitoring', 'Monitoring and Logging', 22),
((SELECT id FROM certifications WHERE code = 'SOA-C02'), 'reliability', 'Reliability and Business Continuity', 16),
((SELECT id FROM certifications WHERE code = 'SOA-C02'), 'deployment', 'Deployment, Provisioning, and Automation', 18),
((SELECT id FROM certifications WHERE code = 'SOA-C02'), 'security', 'Security and Compliance', 18),
((SELECT id FROM certifications WHERE code = 'SOA-C02'), 'troubleshooting', 'Troubleshooting and Incident Response', 26)
ON CONFLICT (certification_id, domain_id) DO NOTHING;

-- Insert domains for DBS-C02
INSERT INTO domains (certification_id, domain_id, name, weight) VALUES
((SELECT id FROM certifications WHERE code = 'DBS-C02'), 'workload', 'Workload-Specific Database Design', 20),
((SELECT id FROM certifications WHERE code = 'DBS-C02'), 'deployment', 'Deployment and Migration', 18),
((SELECT id FROM certifications WHERE code = 'DBS-C02'), 'management', 'Management and Monitoring', 12),
((SELECT id FROM certifications WHERE code = 'DBS-C02'), 'security', 'Security and Compliance', 18),
((SELECT id FROM certifications WHERE code = 'DBS-C02'), 'troubleshooting', 'Troubleshooting and Optimization', 18),
((SELECT id FROM certifications WHERE code = 'DBS-C02'), 'connectivity', 'Database Connectivity', 14)
ON CONFLICT (certification_id, domain_id) DO NOTHING;

-- Insert domains for CFN-C02
INSERT INTO domains (certification_id, domain_id, name, weight) VALUES
((SELECT id FROM certifications WHERE code = 'CFN-C02'), 'network-design', 'Network Design', 25),
((SELECT id FROM certifications WHERE code = 'CFN-C02'), 'hybrid-network', 'Hybrid Network Architecture', 24),
((SELECT id FROM certifications WHERE code = 'CFN-C02'), 'network-security', 'Network Security', 26),
((SELECT id FROM certifications WHERE code = 'CFN-C02'), 'network-optimization', 'Network Optimization', 13),
((SELECT id FROM certifications WHERE code = 'CFN-C02'), 'automation', 'Network Automation', 12)
ON CONFLICT (certification_id, domain_id) DO NOTHING;

-- Insert domains for MLS-C01
INSERT INTO domains (certification_id, domain_id, name, weight) VALUES
((SELECT id FROM certifications WHERE code = 'MLS-C01'), 'data-engineering', 'Data Engineering', 20),
((SELECT id FROM certifications WHERE code = 'MLS-C01'), 'exploratory-data', 'Exploratory Data Analysis', 24),
((SELECT id FROM certifications WHERE code = 'MLS-C01'), 'modeling', 'Modeling', 36),
((SELECT id FROM certifications WHERE code = 'MLS-C01'), 'ml-implementation', 'Machine Learning Implementation and Operations', 20)
ON CONFLICT (certification_id, domain_id) DO NOTHING;

-- Insert domains for SCS-C02
INSERT INTO domains (certification_id, domain_id, name, weight) VALUES
((SELECT id FROM certifications WHERE code = 'SCS-C02'), 'incident-response', 'Incident Response', 26),
((SELECT id FROM certifications WHERE code = 'SCS-C02'), 'logging-monitoring', 'Logging and Monitoring', 20),
((SELECT id FROM certifications WHERE code = 'SCS-C02'), 'infrastructure', 'Infrastructure Security', 20),
((SELECT id FROM certifications WHERE code = 'SCS-C02'), 'identity-access', 'Identity and Access Management', 16),
((SELECT id FROM certifications WHERE code = 'SCS-C02'), 'data-protection', 'Data Protection', 18)
ON CONFLICT (certification_id, domain_id) DO NOTHING;