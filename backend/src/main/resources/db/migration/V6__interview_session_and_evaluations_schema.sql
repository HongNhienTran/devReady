-- ==============================================================================
-- devReady Migration V6: Nâng cấp bảng phỏng vấn giả lập AI Devie Đa Chế Độ & Chuẩn STAR
-- ==============================================================================

-- 1. Bổ sung các cột cho bảng INTERVIEW_SESSIONS
ALTER TABLE interview_sessions
ADD COLUMN IF NOT EXISTS mode VARCHAR(30) DEFAULT 'VIDEO_CALL',
ADD COLUMN IF NOT EXISTS level VARCHAR(50) DEFAULT 'JUNIOR',
ADD COLUMN IF NOT EXISTS cv_id UUID,
ADD COLUMN IF NOT EXISTS current_stage VARCHAR(50) DEFAULT 'GREETING',
ADD COLUMN IF NOT EXISTS current_question_index INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Bổ sung các cột cho bảng INTERVIEW_QUESTIONS
ALTER TABLE interview_questions
ADD COLUMN IF NOT EXISTS category VARCHAR(100),
ADD COLUMN IF NOT EXISTS is_follow_up BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS parent_question_id UUID REFERENCES interview_questions(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS expected_keywords TEXT,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- 3. Bổ sung các cột cho bảng INTERVIEW_ANSWERS
ALTER TABLE interview_answers
ADD COLUMN IF NOT EXISTS feedback TEXT,
ADD COLUMN IF NOT EXISTS suggested_answer TEXT,
ADD COLUMN IF NOT EXISTS duration_seconds INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS answered_at TIMESTAMPTZ DEFAULT NOW();

-- 4. Bổ sung các cột cho bảng INTERVIEW_REPORTS
ALTER TABLE interview_reports
ADD COLUMN IF NOT EXISTS technical_score REAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS problem_solving_score REAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS confidence_score REAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS focus_score REAL DEFAULT 100,
ADD COLUMN IF NOT EXISTS attire_score REAL DEFAULT 100,
ADD COLUMN IF NOT EXISTS recommendation VARCHAR(50) DEFAULT 'HIRE',
ADD COLUMN IF NOT EXISTS strengths TEXT,
ADD COLUMN IF NOT EXISTS weaknesses TEXT,
ADD COLUMN IF NOT EXISTS overall_summary TEXT,
ADD COLUMN IF NOT EXISTS star_breakdown TEXT,
ADD COLUMN IF NOT EXISTS action_plan TEXT,
ADD COLUMN IF NOT EXISTS evaluated_at TIMESTAMPTZ DEFAULT NOW();
