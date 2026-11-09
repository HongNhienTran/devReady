-- Migration V27: Bổ sung module, competency, estimated_duration_minutes, rubric cho interview_questions
-- và lưu vết thời lượng, module thực hiện, unassessed_competencies cho interview_sessions và interview_reports
ALTER TABLE interview_questions
ADD COLUMN IF NOT EXISTS module VARCHAR(50),
ADD COLUMN IF NOT EXISTS competency TEXT,
ADD COLUMN IF NOT EXISTS estimated_duration_minutes REAL DEFAULT 3.0,
ADD COLUMN IF NOT EXISTS rubric TEXT;

ALTER TABLE interview_sessions
ADD COLUMN IF NOT EXISTS duration_minutes INT DEFAULT 30,
ADD COLUMN IF NOT EXISTS active_modules TEXT,
ADD COLUMN IF NOT EXISTS unassessed_competencies TEXT;

ALTER TABLE interview_reports
ADD COLUMN IF NOT EXISTS unassessed_competencies TEXT;
