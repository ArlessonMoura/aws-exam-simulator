-- AWS Certification Simulator: complete schema for a fresh Supabase project.
-- Run this entire file once in Supabase SQL Editor for a new installation.
-- Existing projects must keep their applied migrations; do not use this as an upgrade script.

-- Consolidated source layer: 20240101000000_create_tables.sql

-- Migration: Create tables for AWS Certification Simulator
-- This migration creates all required tables with RLS, indexes, and functions

-- Table: certifications
CREATE TABLE IF NOT EXISTS certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  total_questions INTEGER NOT NULL CHECK (total_questions > 0),
  time_limit_seconds INTEGER NOT NULL CHECK (time_limit_seconds > 0),
  exam_guide_url TEXT,
  prerequisites TEXT[],
  language VARCHAR(50),
  exam_format VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on certifications
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;

-- Policy: Certifications are viewable by everyone
DROP POLICY IF EXISTS "Certifications are viewable by everyone" ON certifications;
CREATE POLICY "Certifications are viewable by everyone"
  ON certifications FOR SELECT
  TO public
  USING (true);

-- Table: domains
CREATE TABLE IF NOT EXISTS domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certification_id UUID NOT NULL REFERENCES certifications(id) ON DELETE CASCADE,
  domain_id VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  weight INTEGER NOT NULL CHECK (weight > 0 AND weight <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(certification_id, domain_id)
);

-- Enable RLS on domains
ALTER TABLE domains ENABLE ROW LEVEL SECURITY;

-- Policy: Domains are viewable by everyone
DROP POLICY IF EXISTS "Domains are viewable by everyone" ON domains;
CREATE POLICY "Domains are viewable by everyone"
  ON domains FOR SELECT
  TO public
  USING (true);

-- Table: questions
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certification_id UUID NOT NULL REFERENCES certifications(id) ON DELETE CASCADE,
  domain_id UUID REFERENCES domains(id) ON DELETE SET NULL,
  question_text TEXT NOT NULL,
  explanation TEXT,
  question_type VARCHAR(20) NOT NULL CHECK (question_type IN ('single', 'multiple')),
  difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on questions
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

-- Policy: Questions are viewable by everyone
DROP POLICY IF EXISTS "Questions are viewable by everyone" ON questions;
CREATE POLICY "Questions are viewable by everyone"
  ON questions FOR SELECT
  TO public
  USING (true);

-- Table: question_options
CREATE TABLE IF NOT EXISTS question_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  option_text TEXT NOT NULL,
  option_letter CHAR(1) NOT NULL CHECK (option_letter IN ('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H')),
  is_correct BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(question_id, option_letter)
);

-- Enable RLS on question_options
ALTER TABLE question_options ENABLE ROW LEVEL SECURITY;

-- Policy: Question options are viewable by everyone
DROP POLICY IF EXISTS "Question options are viewable by everyone" ON question_options;
CREATE POLICY "Question options are viewable by everyone"
  ON question_options FOR SELECT
  TO public
  USING (true);

-- Table: question_alternatives
CREATE TABLE IF NOT EXISTS question_alternatives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  correct_options VARCHAR(10)[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(question_id)
);

-- Enable RLS on question_alternatives
ALTER TABLE question_alternatives ENABLE ROW LEVEL SECURITY;

-- Policy: Question alternatives are viewable by everyone
DROP POLICY IF EXISTS "Question alternatives are viewable by everyone" ON question_alternatives;
CREATE POLICY "Question alternatives are viewable by everyone"
  ON question_alternatives FOR SELECT
  TO public
  USING (true);

-- Table: exam_attempts
CREATE TABLE IF NOT EXISTS exam_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  certification_id UUID NOT NULL REFERENCES certifications(id),
  mode VARCHAR(20) NOT NULL CHECK (mode IN ('training', 'exam')),
  total_questions INTEGER NOT NULL,
  correct_answers INTEGER NOT NULL,
  score DECIMAL(5,2) NOT NULL CHECK (score >= 0 AND score <= 100),
  time_elapsed_seconds INTEGER NOT NULL,
  time_limit_seconds INTEGER NOT NULL,
  domain_performance JSONB NOT NULL DEFAULT '{}'::jsonb,
  was_completed BOOLEAN DEFAULT false,
  was_submitted BOOLEAN DEFAULT false,
  submitted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on exam_attempts
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own exam attempts
DROP POLICY IF EXISTS "Users can view their own exam attempts" ON exam_attempts;
CREATE POLICY "Users can view their own exam attempts"
  ON exam_attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own exam attempts
DROP POLICY IF EXISTS "Users can insert their own exam attempts" ON exam_attempts;
CREATE POLICY "Users can insert their own exam attempts"
  ON exam_attempts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own exam attempts
DROP POLICY IF EXISTS "Users can update their own exam attempts" ON exam_attempts;
CREATE POLICY "Users can update their own exam attempts"
  ON exam_attempts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Table: exam_attempt_answers
CREATE TABLE IF NOT EXISTS exam_attempt_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_attempt_id UUID NOT NULL REFERENCES exam_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id),
  selected_options VARCHAR(10)[] NOT NULL,
  is_correct BOOLEAN NOT NULL,
  is_marked_for_review BOOLEAN DEFAULT false,
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(exam_attempt_id, question_id)
);

-- Enable RLS on exam_attempt_answers
ALTER TABLE exam_attempt_answers ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own exam attempt answers
DROP POLICY IF EXISTS "Users can view their own exam attempt answers" ON exam_attempt_answers;
CREATE POLICY "Users can view their own exam attempt answers"
  ON exam_attempt_answers FOR SELECT
  TO authenticated
  USING (
    exam_attempt_id IN (
      SELECT id FROM exam_attempts WHERE user_id = auth.uid()
    )
  );

-- Policy: Users can insert their own exam attempt answers
DROP POLICY IF EXISTS "Users can insert their own exam attempt answers" ON exam_attempt_answers;
CREATE POLICY "Users can insert their own exam attempt answers"
  ON exam_attempt_answers FOR INSERT
  TO authenticated
  WITH CHECK (
    exam_attempt_id IN (
      SELECT id FROM exam_attempts WHERE user_id = auth.uid()
    )
  );

-- Policy: Users can update their own exam attempt answers
DROP POLICY IF EXISTS "Users can update their own exam attempt answers" ON exam_attempt_answers;
CREATE POLICY "Users can update their own exam attempt answers"
  ON exam_attempt_answers FOR UPDATE
  TO authenticated
  USING (
    exam_attempt_id IN (
      SELECT id FROM exam_attempts WHERE user_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_certifications_code ON certifications(code);

CREATE INDEX IF NOT EXISTS idx_domains_certification_id ON domains(certification_id);

CREATE INDEX IF NOT EXISTS idx_questions_certification_id ON questions(certification_id);
CREATE INDEX IF NOT EXISTS idx_questions_domain_id ON questions(domain_id);
CREATE INDEX IF NOT EXISTS idx_questions_type ON questions(question_type);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_questions_active ON questions(is_active);

CREATE INDEX IF NOT EXISTS idx_question_options_question_id ON question_options(question_id);

CREATE INDEX IF NOT EXISTS idx_question_alternatives_question_id ON question_alternatives(question_id);

CREATE INDEX IF NOT EXISTS idx_exam_attempts_user_id ON exam_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_exam_attempts_certification_id ON exam_attempts(certification_id);
CREATE INDEX IF NOT EXISTS idx_exam_attempts_mode ON exam_attempts(mode);
CREATE INDEX IF NOT EXISTS idx_exam_attempts_created_at ON exam_attempts(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_exam_attempt_answers_exam_attempt_id ON exam_attempt_answers(exam_attempt_id);
CREATE INDEX IF NOT EXISTS idx_exam_attempt_answers_question_id ON exam_attempt_answers(question_id);

GRANT SELECT ON certifications, domains, questions, question_options, question_alternatives TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON exam_attempts, exam_attempt_answers TO authenticated;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers to tables
DROP TRIGGER IF EXISTS update_certifications_updated_at ON certifications;
CREATE TRIGGER update_certifications_updated_at
  BEFORE UPDATE ON certifications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_questions_updated_at ON questions;
CREATE TRIGGER update_questions_updated_at
  BEFORE UPDATE ON questions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_exam_attempts_updated_at ON exam_attempts;
CREATE TRIGGER update_exam_attempts_updated_at
  BEFORE UPDATE ON exam_attempts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Consolidated source layer: 20240101000001_seed_certifications.sql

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
('DVA-C02', 'AWS Certified Developer – Associate', 'Valida conhecimento em desenvolver, testar, implantar e depurar aplicações na AWS.', 65, 7800, 'https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/developer-associate-02.html', ARRAY['1 ano de experiência em desenvolvimento ou suporte a aplicações AWS', 'Conhecimento em pelo menos uma linguagem de programação'], 'Inglês', 'Multiple choice e Multiple response')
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
((SELECT id FROM certifications WHERE code = 'DVA-C02'), 'development', 'Development with AWS Services', 32),
((SELECT id FROM certifications WHERE code = 'DVA-C02'), 'security', 'Security', 26),
((SELECT id FROM certifications WHERE code = 'DVA-C02'), 'deployment', 'Deployment', 24),
((SELECT id FROM certifications WHERE code = 'DVA-C02'), 'troubleshooting', 'Troubleshooting and Optimization', 18)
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

-- Consolidated source layer: 20240101000002_add_question_source_key.sql

-- Stable import identity so rerunning the local JSON importer updates rather than duplicates questions.
ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS source_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_questions_source_key
  ON questions(source_key);

-- Consolidated source layer: 20240101000003_correct_dva_c02_domains.sql

UPDATE certifications
SET total_questions = 65,
    exam_guide_url = 'https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/developer-associate-02.html'
WHERE code = 'DVA-C02';

UPDATE domains
SET name = 'Development with AWS Services', weight = 32
WHERE certification_id = (SELECT id FROM certifications WHERE code = 'DVA-C02')
  AND domain_id = 'development';

UPDATE domains
SET name = 'Security', weight = 26
WHERE certification_id = (SELECT id FROM certifications WHERE code = 'DVA-C02')
  AND domain_id = 'security';

UPDATE domains
SET name = 'Troubleshooting and Optimization', weight = 18
WHERE certification_id = (SELECT id FROM certifications WHERE code = 'DVA-C02')
  AND domain_id = 'troubleshooting';

INSERT INTO domains (certification_id, domain_id, name, weight)
SELECT id, 'deployment', 'Deployment', 24
FROM certifications
WHERE code = 'DVA-C02'
ON CONFLICT (certification_id, domain_id)
DO UPDATE SET name = EXCLUDED.name, weight = EXCLUDED.weight;

-- Consolidated source layer: 20240101000004_grant_service_role_question_import.sql

-- Allow the trusted local importer to read certification metadata and write questions.
GRANT SELECT ON TABLE certifications, domains TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE questions TO service_role;
GRANT SELECT, INSERT, DELETE ON TABLE question_options, question_alternatives TO service_role;

-- A single transaction replaces a question and its options/gabarito atomically.
CREATE OR REPLACE FUNCTION public.admin_import_question_batch(p_rows JSONB)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_row JSONB;
  v_question JSONB;
  v_question_id UUID;
  v_certification_id UUID;
  v_domain_id UUID;
  v_question_type TEXT;
  v_correct_options VARCHAR(10)[];
  v_imported_count INTEGER := 0;
BEGIN
  IF jsonb_typeof(p_rows) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'O lote deve ser um array JSON.';
  END IF;
  IF jsonb_array_length(p_rows) < 1 OR jsonb_array_length(p_rows) > 250 THEN
    RAISE EXCEPTION 'O lote deve conter entre 1 e 250 questões.';
  END IF;

  FOR v_row IN SELECT batch_row.value FROM jsonb_array_elements(p_rows) AS batch_row(value)
  LOOP
    v_question := v_row->'question';
    IF jsonb_typeof(v_question) <> 'object'
       OR COALESCE(NULLIF(trim(v_question->>'source_key'), ''), '') = ''
       OR COALESCE(NULLIF(trim(v_question->>'question_text'), ''), '') = '' THEN
      RAISE EXCEPTION 'Questão sem chave de origem, texto ou estrutura válida.';
    END IF;

    v_certification_id := (v_question->>'certification_id')::UUID;
    v_domain_id := NULLIF(v_question->>'domain_id', '')::UUID;
    v_question_type := v_question->>'question_type';

    IF NOT EXISTS (SELECT 1 FROM certifications WHERE id = v_certification_id) THEN
      RAISE EXCEPTION 'Certificação não encontrada.';
    END IF;
    IF v_domain_id IS NOT NULL AND NOT EXISTS (
      SELECT 1
      FROM domains
      WHERE id = v_domain_id
        AND certification_id = v_certification_id
    ) THEN
      RAISE EXCEPTION 'Domínio não pertence à certificação informada.';
    END IF;
    IF v_question_type IS NULL OR v_question_type NOT IN ('single', 'multiple') THEN
      RAISE EXCEPTION 'Tipo de questão inválido.';
    END IF;
    IF jsonb_typeof(v_row->'options') IS DISTINCT FROM 'array' THEN
      RAISE EXCEPTION 'Alternativas devem ser um array JSON.';
    END IF;
    IF jsonb_array_length(v_row->'options') < 2
       OR jsonb_array_length(v_row->'options') > 8 THEN
      RAISE EXCEPTION 'Tipo de questão ou alternativas inválidas.';
    END IF;
    IF v_question_type = 'single' THEN
      IF (
        SELECT count(*)
        FROM jsonb_array_elements(v_row->'options') AS option_row(value)
        WHERE COALESCE((option_row.value->>'is_correct')::BOOLEAN, false)
      ) <> 1 THEN
        RAISE EXCEPTION 'Questões de resposta única devem ter exatamente uma alternativa correta.';
      END IF;
    END IF;
    IF v_question_type = 'multiple' THEN
      IF jsonb_typeof(v_row->'correctLetters') IS DISTINCT FROM 'array' THEN
        RAISE EXCEPTION 'Gabarito de múltipla escolha deve ser um array JSON.';
      END IF;
      IF jsonb_array_length(v_row->'correctLetters') < 2 THEN
        RAISE EXCEPTION 'Gabarito de múltipla escolha inválido.';
      END IF;
      IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements_text(v_row->'correctLetters') AS correct_letter(value)
        WHERE NOT EXISTS (
          SELECT 1
          FROM jsonb_array_elements(v_row->'options') AS option_row(value)
          WHERE upper(option_row.value->>'option_letter') = upper(correct_letter.value)
        )
      ) THEN
        RAISE EXCEPTION 'Gabarito de múltipla escolha inválido.';
      END IF;
    END IF;

    INSERT INTO questions (
      source_key,
      certification_id,
      domain_id,
      question_text,
      explanation,
      question_type,
      difficulty,
      is_active
    )
    VALUES (
      v_question->>'source_key',
      v_certification_id,
      v_domain_id,
      v_question->>'question_text',
      COALESCE(v_question->>'explanation', ''),
      v_question_type,
      NULLIF(v_question->>'difficulty', ''),
      COALESCE((v_question->>'is_active')::BOOLEAN, true)
    )
    ON CONFLICT (source_key) DO UPDATE SET
      certification_id = EXCLUDED.certification_id,
      domain_id = EXCLUDED.domain_id,
      question_text = EXCLUDED.question_text,
      explanation = EXCLUDED.explanation,
      question_type = EXCLUDED.question_type,
      difficulty = EXCLUDED.difficulty,
      is_active = EXCLUDED.is_active,
      updated_at = NOW()
    RETURNING id INTO v_question_id;

    DELETE FROM question_options WHERE question_id = v_question_id;
    INSERT INTO question_options (
      question_id,
      option_letter,
      option_text,
      is_correct
    )
    SELECT
      v_question_id,
      option_row.value->>'option_letter',
      option_row.value->>'option_text',
      COALESCE((option_row.value->>'is_correct')::BOOLEAN, false)
    FROM jsonb_array_elements(v_row->'options') AS option_row(value);

    DELETE FROM question_alternatives WHERE question_id = v_question_id;
    IF v_question_type = 'multiple' THEN
      SELECT array_agg(correct_option.value::VARCHAR(10))
      INTO v_correct_options
      FROM jsonb_array_elements_text(v_row->'correctLetters') AS correct_option(value);
      INSERT INTO question_alternatives (question_id, correct_options)
      VALUES (v_question_id, v_correct_options);
    END IF;

    v_imported_count := v_imported_count + 1;
  END LOOP;

  RETURN v_imported_count;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_import_question_batch(JSONB)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_import_question_batch(JSONB)
  TO service_role;

-- Consolidated source layer: 20240101000005_add_domain_performance_to_exam_attempts.sql

ALTER TABLE exam_attempts
  ADD COLUMN IF NOT EXISTS domain_performance JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Admin profile metrics are exposed only to the trusted Edge Function service role.
CREATE OR REPLACE FUNCTION public.admin_list_user_profiles(
  p_limit INTEGER DEFAULT 25,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH attempt_stats AS (
    SELECT
      ea.user_id,
      COUNT(*) FILTER (
        WHERE ea.mode = 'exam' AND ea.was_submitted IS TRUE
      ) AS submitted_exams,
      COUNT(*) FILTER (WHERE ea.mode = 'training') AS training_sessions,
      COUNT(*) FILTER (
        WHERE ea.mode = 'exam'
          AND ea.was_submitted IS TRUE
          AND ea.score >= 70
      ) AS passed_exams,
      ROUND(AVG(ea.score) FILTER (
        WHERE ea.mode = 'exam' AND ea.was_submitted IS TRUE
      ), 1) AS average_score,
      MAX(ea.score) FILTER (
        WHERE ea.mode = 'exam' AND ea.was_submitted IS TRUE
      ) AS best_score,
      SUM(ea.score) FILTER (
        WHERE ea.mode = 'exam' AND ea.was_submitted IS TRUE
      ) AS score_sum,
      COALESCE(SUM(ea.total_questions) FILTER (
        WHERE ea.mode = 'exam' AND ea.was_submitted IS TRUE
      ), 0) AS total_questions,
      ROUND(AVG(ea.time_elapsed_seconds) FILTER (
        WHERE ea.mode = 'exam' AND ea.was_submitted IS TRUE
      )) AS average_time_seconds,
      COUNT(DISTINCT ea.certification_id) FILTER (
        WHERE ea.mode = 'exam' AND ea.was_submitted IS TRUE
      ) AS certifications_attempted,
      COUNT(*) FILTER (
        WHERE ea.mode = 'exam'
          AND ea.was_submitted IS TRUE
          AND ea.submitted_at >= NOW() - INTERVAL '30 days'
      ) AS exams_last_30_days,
      MAX(ea.submitted_at) FILTER (
        WHERE ea.mode = 'exam' AND ea.was_submitted IS TRUE
      ) AS last_exam_at
    FROM public.exam_attempts ea
    GROUP BY ea.user_id
  ),
  answer_stats AS (
    SELECT ea.user_id, COUNT(eaa.id) AS answered_questions
    FROM public.exam_attempts ea
    JOIN public.exam_attempt_answers eaa
      ON eaa.exam_attempt_id = ea.id
    GROUP BY ea.user_id
  ),
  profiles AS (
    SELECT
      u.id AS user_id,
      u.email,
      COALESCE(
        NULLIF(u.raw_user_meta_data ->> 'full_name', ''),
        NULLIF(u.raw_user_meta_data ->> 'name', ''),
        u.email
      ) AS display_name,
      COALESCE(
        u.raw_user_meta_data ->> 'avatar_url',
        u.raw_user_meta_data ->> 'picture'
      ) AS avatar_url,
      u.created_at AS account_created_at,
      u.last_sign_in_at,
      COALESCE(a.submitted_exams, 0) AS submitted_exams,
      COALESCE(a.training_sessions, 0) AS training_sessions,
      COALESCE(a.passed_exams, 0) AS passed_exams,
      a.average_score,
      a.best_score,
      COALESCE(a.score_sum, 0) AS score_sum,
      COALESCE(a.total_questions, 0) AS total_questions,
      COALESCE(ans.answered_questions, 0) AS answered_questions,
      a.average_time_seconds,
      COALESCE(a.certifications_attempted, 0) AS certifications_attempted,
      COALESCE(a.exams_last_30_days, 0) AS exams_last_30_days,
      a.last_exam_at,
      ROUND(
        100.0 * COALESCE(a.passed_exams, 0)
        / NULLIF(COALESCE(a.submitted_exams, 0), 0),
        1
      ) AS pass_rate
    FROM auth.users u
    LEFT JOIN attempt_stats a ON a.user_id = u.id
    LEFT JOIN answer_stats ans ON ans.user_id = u.id
  ),
  summary AS (
    SELECT
      COUNT(*) AS total_profiles,
      COUNT(*) FILTER (
        WHERE last_sign_in_at >= NOW() - INTERVAL '30 days'
      ) AS active_profiles_last_30_days,
      COALESCE(SUM(submitted_exams), 0) AS submitted_exams,
      COALESCE(SUM(exams_last_30_days), 0) AS exams_last_30_days,
      COALESCE(SUM(total_questions), 0) AS questions_in_submitted_exams,
      COALESCE(SUM(answered_questions), 0) AS answered_questions,
      ROUND(
        SUM(score_sum) / NULLIF(SUM(submitted_exams), 0),
        1
      ) AS overall_average_score
    FROM profiles
  ),
  page_rows AS (
    SELECT
      user_id,
      email,
      display_name,
      avatar_url,
      account_created_at,
      last_sign_in_at,
      submitted_exams,
      training_sessions,
      passed_exams,
      average_score,
      best_score,
      total_questions,
      answered_questions,
      average_time_seconds,
      certifications_attempted,
      exams_last_30_days,
      last_exam_at,
      pass_rate
    FROM profiles
    ORDER BY last_sign_in_at DESC NULLS LAST, account_created_at DESC
    LIMIT LEAST(GREATEST(COALESCE(p_limit, 25), 1), 100)
    OFFSET GREATEST(COALESCE(p_offset, 0), 0)
  )
  SELECT jsonb_build_object(
    'summary', (SELECT TO_JSONB(summary) FROM summary),
    'users', COALESCE(
      (SELECT JSONB_AGG(TO_JSONB(page_rows) ORDER BY
        page_rows.last_sign_in_at DESC NULLS LAST,
        page_rows.account_created_at DESC
      ) FROM page_rows),
      '[]'::jsonb
    )
  );
$$;

REVOKE ALL ON FUNCTION public.admin_list_user_profiles(INTEGER, INTEGER)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_user_profiles(INTEGER, INTEGER)
  TO service_role;
