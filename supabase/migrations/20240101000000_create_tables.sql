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
CREATE POLICY IF NOT EXISTS "Certifications are viewable by everyone"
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
CREATE POLICY IF NOT EXISTS "Domains are viewable by everyone"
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
CREATE POLICY IF NOT EXISTS "Questions are viewable by everyone"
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
CREATE POLICY IF NOT EXISTS "Question options are viewable by everyone"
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
CREATE POLICY IF NOT EXISTS "Question alternatives are viewable by everyone"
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
  was_completed BOOLEAN DEFAULT false,
  was_submitted BOOLEAN DEFAULT false,
  submitted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on exam_attempts
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own exam attempts
CREATE POLICY IF NOT EXISTS "Users can view their own exam attempts"
  ON exam_attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own exam attempts
CREATE POLICY IF NOT EXISTS "Users can insert their own exam attempts"
  ON exam_attempts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own exam attempts
CREATE POLICY IF NOT EXISTS "Users can update their own exam attempts"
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
CREATE POLICY IF NOT EXISTS "Users can view their own exam attempt answers"
  ON exam_attempt_answers FOR SELECT
  TO authenticated
  USING (
    exam_attempt_id IN (
      SELECT id FROM exam_attempts WHERE user_id = auth.uid()
    )
  );

-- Policy: Users can insert their own exam attempt answers
CREATE POLICY IF NOT EXISTS "Users can insert their own exam attempt answers"
  ON exam_attempt_answers FOR INSERT
  TO authenticated
  WITH CHECK (
    exam_attempt_id IN (
      SELECT id FROM exam_attempts WHERE user_id = auth.uid()
    )
  );

-- Policy: Users can update their own exam attempt answers
CREATE POLICY IF NOT EXISTS "Users can update their own exam attempt answers"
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