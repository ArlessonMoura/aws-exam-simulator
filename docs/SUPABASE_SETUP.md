# Supabase Setup Guide

## Overview

Este documento descreve o schema do banco de dados Supabase para o AWS Certification Simulator e como configurá-lo.

## Database Schema

### Entity Relationship Diagram

```
certifications (1) ----< (N) domains (1) ----< (N) questions (1) ----< (N) question_options
     |                                                                 |
     |                                                                 |
     |                                                                 v
     |                                                           (N) question_alternatives
     |
     v
(N) exam_attempts (1) ----< (N) exam_attempt_answers
```

### Tables

#### 1. certifications

Armazena informações sobre as certificações AWS.

```sql
CREATE TABLE certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  total_questions INTEGER NOT NULL,
  time_limit_seconds INTEGER NOT NULL,
  exam_guide_url TEXT,
  prerequisites TEXT[],
  language VARCHAR(50),
  exam_format VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;

-- Policies: Read-only for everyone
CREATE POLICY "Certifications are viewable by everyone"
  ON certifications FOR SELECT
  TO public
  USING (true);
```

**Constraints**:
- `code` deve ser único (ex: "AIF-C01", "CLF-C02")
- `total_questions` deve ser positivo
- `time_limit_seconds` deve ser positivo

**Sample Data**:
```sql
INSERT INTO certifications (code, name, description, total_questions, time_limit_seconds, exam_guide_url, prerequisites, language, exam_format) VALUES
('AIF-C01', 'AWS Certified AI Practitioner', 'Valida conhecimento fundamental de conceitos de IA e aprendizado de máquina na nuvem AWS.', 65, 5400, 'https://aws.amazon.com/certification/certified-ai-practitioner/', ARRAY['Conhecimento básico de IT', 'Compreensão de conceitos de nuvem'], 'Inglês', 'Multiple choice'),
('CLF-C02', 'AWS Certified Cloud Practitioner', 'Valida compreensão geral dos serviços de nuvem AWS, terminologia básica e conceitos de segurança.', 65, 5400, 'https://aws.amazon.com/certification/cloud-practitioner/', ARRAY['6 meses de experiência com AWS Cloud'], 'Inglês', 'Multiple choice');
```

---

#### 2. domains

Armazena os domínios de conhecimento para cada certificação.

```sql
CREATE TABLE domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certification_id UUID NOT NULL REFERENCES certifications(id) ON DELETE CASCADE,
  domain_id VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  weight INTEGER NOT NULL CHECK (weight > 0 AND weight <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(certification_id, domain_id)
);

-- Enable RLS
ALTER TABLE domains ENABLE ROW LEVEL SECURITY;

-- Policies: Read-only for everyone
CREATE POLICY "Domains are viewable by everyone"
  ON domains FOR SELECT
  TO public
  USING (true);
```

**Constraints**:
- `certification_id` é chave estrangeira para `certifications`
- `domain_id` é único por certificação (ex: "machine-learning", "cloud-concepts")
- `weight` deve estar entre 1 e 100

**Sample Data**:
```sql
INSERT INTO domains (certification_id, domain_id, name, weight) VALUES
((SELECT id FROM certifications WHERE code = 'AIF-C01'), 'machine-learning', 'Machine Learning on AWS', 20),
((SELECT id FROM certifications WHERE code = 'AIF-C01'), 'ai-services', 'AI Services and Their Use Cases', 20),
((SELECT id FROM certifications WHERE code = 'AIF-C01'), 'generative-ai', 'Generative AI on AWS', 25);
```

---

#### 3. questions

Armazena as questões dos exames.

```sql
CREATE TABLE questions (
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

-- Enable RLS
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

-- Policies: Read-only for everyone
CREATE POLICY "Questions are viewable by everyone"
  ON questions FOR SELECT
  TO public
  USING (true);
```

**Constraints**:
- `certification_id` é chave estrangeira para `certifications`
- `domain_id` é chave estrangeira para `domains` (opcional)
- `question_type` deve ser "single" ou "multiple"
- `difficulty` pode ser "easy", "medium" ou "hard"

**Sample Data**:
```sql
INSERT INTO questions (certification_id, domain_id, question_text, explanation, question_type, difficulty) VALUES
((SELECT id FROM certifications WHERE code = 'AIF-C01'), (SELECT id FROM domains WHERE domain_id = 'machine-learning'), 'Qual tipo de aprendizado de máquina é mais adequado para classificar imagens?', 'Aprendizado supervisionado é ideal para classificação quando temos dados rotulados.', 'single', 'medium');
```

---

#### 4. question_options

Armazena as alternativas de cada questão.

```sql
CREATE TABLE question_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  option_text TEXT NOT NULL,
  option_letter CHAR(1) NOT NULL CHECK (option_letter IN ('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H')),
  is_correct BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(question_id, option_letter)
);

-- Enable RLS
ALTER TABLE question_options ENABLE ROW LEVEL SECURITY;

-- Policies: Read-only for everyone
CREATE POLICY "Question options are viewable by everyone"
  ON question_options FOR SELECT
  TO public
  USING (true);
```

**Constraints**:
- `question_id` é chave estrangeira para `questions`
- `option_letter` deve ser A-H
- Cada questão-estado deve ter opção única por letra

**Sample Data**:
```sql
INSERT INTO question_options (question_id, option_text, option_letter, is_correct) VALUES
((SELECT id FROM questions ORDER BY created_at DESC LIMIT 1), 'Aprendizado supervisionado', 'A', true),
((SELECT id FROM questions ORDER BY created_at DESC LIMIT 1), 'Aprendizado não supervisionado', 'B', false),
((SELECT id FROM questions ORDER BY created_at DESC LIMIT 1), 'Aprendizado por reforço', 'C', false),
((SELECT id FROM questions ORDER BY created_at DESC LIMIT 1), 'Aprendizado semi-supervisionado', 'D', false);
```

---

#### 5. question_alternatives

Armazena as alternativas corretas para questões de múltipla escolha (tipo "multiple").

```sql
CREATE TABLE question_alternatives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  correct_options VARCHAR(10)[] NOT NULL, -- Array de letras ['A', 'C', 'D']
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(question_id)
);

-- Enable RLS
ALTER TABLE question_alternatives ENABLE ROW LEVEL SECURITY;

-- Policies: Read-only for everyone
CREATE POLICY "Question alternatives are viewable by everyone"
  ON question_alternatives FOR SELECT
  TO public
  USING (true);
```

**Constraints**:
- `question_id` é chave estrangeira para `questions`
- Cada questão múltipla tem exatamente um registro nesta tabela
- `correct_options` é um array de letras (ex: ['A', 'C', 'D'])

**Sample Data**:
```sql
-- Para questões do tipo "multiple"
INSERT INTO question_alternatives (question_id, correct_options) VALUES
((SELECT id FROM questions WHERE question_type = 'multiple' LIMIT 1), ARRAY['A', 'C', 'D']);
```

---

#### 6. exam_attempts

Armazena as tentativas de exame dos usuários.

```sql
CREATE TABLE exam_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  certification_id UUID NOT NULL REFERENCES certifications(id),
  mode VARCHAR(20) NOT NULL CHECK (mode IN ('training', 'exam')),
  total_questions INTEGER NOT NULL,
  correct_answers INTEGER NOT NULL,
  score DECIMAL(5,2) NOT NULL,
  time_elapsed_seconds INTEGER NOT NULL,
  time_limit_seconds INTEGER NOT NULL,
  was_completed BOOLEAN DEFAULT false,
  was_submitted BOOLEAN DEFAULT false,
  submitted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;

-- Policies: Users can only see their own attempts
CREATE POLICY "Users can view their own exam attempts"
  ON exam_attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policies: Users can insert their own attempts
CREATE POLICY "Users can insert their own exam attempts"
  ON exam_attempts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policies: Users can update their own attempts
CREATE POLICY "Users can update their own exam attempts"
  ON exam_attempts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);
```

**Constraints**:
- `user_id` é chave estrangeira para `auth.users`
- `certification_id` é chave estrangeira para `certifications`
- `mode` deve ser "training" ou "exam"
- `score` deve estar entre 0 e 100

**Sample Data**:
```sql
INSERT INTO exam_attempts (user_id, certification_id, mode, total_questions, correct_answers, score, time_elapsed_seconds, time_limit_seconds, was_completed, was_submitted) VALUES
(auth.uid(), (SELECT id FROM certifications WHERE code = 'AIF-C01'), 'training', 10, 8, 80.00, 300, 5400, true, true);
```

---

#### 7. exam_attempt_answers

Armazena as respostas do usuário em cada tentativa de exame.

```sql
CREATE TABLE exam_attempt_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_attempt_id UUID NOT NULL REFERENCES exam_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id),
  selected_options VARCHAR(10)[] NOT NULL, -- Array de letras ['A', 'C'] ou ['A'] para single
  is_correct BOOLEAN NOT NULL,
  is_marked_for_review BOOLEAN DEFAULT false,
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(exam_attempt_id, question_id)
);

-- Enable RLS
ALTER TABLE exam_attempt_answers ENABLE ROW LEVEL SECURITY;

-- Policies: Users can only view their own answers
CREATE POLICY "Users can view their own exam attempt answers"
  ON exam_attempt_answers FOR SELECT
  TO authenticated
  USING (
    exam_attempt_id IN (
      SELECT id FROM exam_attempts WHERE user_id = auth.uid()
    )
  );

-- Policies: Users can insert their own answers
CREATE POLICY "Users can insert their own exam attempt answers"
  ON exam_attempt_answers FOR INSERT
  TO authenticated
  WITH CHECK (
    exam_attempt_id IN (
      SELECT id FROM exam_attempts WHERE user_id = auth.uid()
    )
  );

-- Policies: Users can update their own answers
CREATE POLICY "Users can update their own exam attempt answers"
  ON exam_attempt_answers FOR UPDATE
  TO authenticated
  USING (
    exam_attempt_id IN (
      SELECT id FROM exam_attempts WHERE user_id = auth.uid()
    )
  );
```

**Constraints**:
- `exam_attempt_id` é chave estrangeira para `exam_attempts`
- `question_id` é chave estrangeira para `questions`
- Cada combinação exam_attempt_id + question_id é única
- `selected_options` é um array de letras

**Sample Data**:
```sql
INSERT INTO exam_attempt_answers (exam_attempt_id, question_id, selected_options, is_correct, is_marked_for_review) VALUES
((SELECT id FROM exam_attempts ORDER BY created_at DESC LIMIT 1), (SELECT id FROM questions LIMIT 1), ARRAY['A'], true, false);
```

---

## Indexes

Criar índices para melhorar performance:

```sql
-- Indexes for certifications
CREATE INDEX idx_certifications_code ON certifications(code);

-- Indexes for domains
CREATE INDEX idx_domains_certification_id ON domains(certification_id);

-- Indexes for questions
CREATE INDEX idx_questions_certification_id ON questions(certification_id);
CREATE INDEX idx_questions_domain_id ON questions(domain_id);
CREATE INDEX idx_questions_type ON questions(question_type);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);
CREATE INDEX idx_questions_active ON questions(is_active);

-- Indexes for question_options
CREATE INDEX idx_question_options_question_id ON question_options(question_id);

-- Indexes for question_alternatives
CREATE INDEX idx_question_alternatives_question_id ON question_alternatives(question_id);

-- Indexes for exam_attempts
CREATE INDEX idx_exam_attempts_user_id ON exam_attempts(user_id);
CREATE INDEX idx_exam_attempts_certification_id ON exam_attempts(certification_id);
CREATE INDEX idx_exam_attempts_mode ON exam_attempts(mode);
CREATE INDEX idx_exam_attempts_created_at ON exam_attempts(created_at DESC);

-- Indexes for exam_attempt_answers
CREATE INDEX idx_exam_attempt_answers_exam_attempt_id ON exam_attempt_answers(exam_attempt_id);
CREATE INDEX idx_exam_attempt_answers_question_id ON exam_attempt_answers(question_id);
```

---

## Functions

### Function: Update updated_at timestamp

Cria trigger para atualizar automaticamente o campo `updated_at`:

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to tables
CREATE TRIGGER update_certifications_updated_at
  BEFORE UPDATE ON certifications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_questions_updated_at
  BEFORE UPDATE ON questions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exam_attempts_updated_at
  BEFORE UPDATE ON exam_attempts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

---

## Migrations

### Migration 1: Create tables

Arquivo: `supabase/migrations/20240101000000_create_tables.sql`

```sql
-- Create all tables with RLS, indexes, and functions
-- (Copy the SQL from above sections)
```

### Migration 2: Seed initial data

Arquivo: `supabase/migrations/20240101000001_seed_certifications.sql`

```sql
-- Insert initial certifications and domains
-- (Copy the sample data from above sections)
```

---

## Setup Instructions

### 1. Create Supabase Project

1. Acesse [supabase.com](https://supabase.com)
2. Crie um novo projeto
3. Anote as credenciais:
   - Project URL
   - Anon Public Key
   - Service Role Key (use with caution)

### 2. Create Tables

Opção A: Via Supabase Dashboard
1. Acesse o SQL Editor
2. Execute os scripts SQL acima sequencialmente

Opção B: Via Supabase CLI
```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to project
supabase link --project-ref YOUR_PROJECT_REF

# Apply migrations
supabase db push
```

### 3. Configure Environment Variables

Crie `.env` no projeto:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Test Connection

```javascript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// Test connection
const { data, error } = await supabase
  .from('certifications')
  .select('*')
  .limit(1);

console.log(data, error);
```

---

## Security Considerations

### Row Level Security (RLS)

Todas as tabelas têm RLS habilitado com políticas apropriadas:
- Tabelas públicas (certifications, domains, questions, etc.): Leitura para todos
- Tabelas de usuário (exam_attempts, exam_attempt_answers): Acesso restrito ao próprio usuário

### Authentication

- Usuários precisam estar autenticados para criar tentativas de exame
- Anon key permite leitura de dados públicos
- Service role key deve ser usada apenas no backend (nunca no frontend)

### Data Validation

- Validação de tipos no nível do banco
- Check constraints para valores válidos
- Foreign keys para integridade referencial

---

## Performance Optimization

### Connection Pooling

Supabase fornece connection pooling automaticamente. Configure se necessário:
- Use transactions para múltiplas operações
- Batch inserts quando possível

### Query Optimization

- Use índices criados acima
- Use `select()` com colunas específicas ao invés de `*`
- Use filters (`eq`, `in`, `like`) ao invés de filtrar no frontend

### Caching

- Supabase Edge Functions podem ser usadas para caching
- Considerar Redis para dados frequentemente acessados

---

## Maintenance

### Backup

Supabase faz backup automaticamente. Para backup manual:
```bash
supabase db dump
```

### Migration Management

```bash
# Create new migration
supabase migration new migration_name

# Apply migrations
supabase db push

# Check migration status
supabase migration list
```

### Schema Updates

Para atualizar o schema:
1. Criar nova migration
2. Testar em ambiente de desenvolvimento
3. Aplicar em produção via `supabase db push`

---

## Troubleshooting

### Connection Issues

- Verifique se as credenciais estão corretas no `.env`
- Verifique se o projeto Supabase está ativo
- Verifique se RLS está configurado corretamente

### RLS Issues

- Verifique se as políticas estão habilitadas
- Teste com usuário autenticado
- Use `supabase.auth.getUser()` para debug

### Performance Issues

- Verifique se os índices estão criados
- Use `EXPLAIN ANALYZE` para analisar queries
- Considere otimizar queries complexas

---

## Next Steps

Após configurar o Supabase:
1. Implementar repositórios JavaScript para acessar os dados
2. Integrar com o Quiz Engine
3. Implementar autenticação de usuários
4. Criar UI para seleção de certificações via Supabase
5. Implementar histórico de tentativas de exame