-- ==============================================================================
-- devReady Migration V12: Tạo bảng Ngân Hàng Câu Hỏi Phỏng Vấn (Question Bank)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS interview_question_bank (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    external_id VARCHAR(100) UNIQUE NOT NULL,
    question_number INT,
    question TEXT NOT NULL,
    answer_summary TEXT,
    answer_detail TEXT,
    code_examples TEXT,
    category VARCHAR(100) NOT NULL,
    tags TEXT,
    target_positions VARCHAR(255) DEFAULT 'FRONTEND_DEVELOPER,FULLSTACK_DEVELOPER',
    target_level VARCHAR(50) DEFAULT 'FRESHER',
    source VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_iqb_category ON interview_question_bank(category);
CREATE INDEX IF NOT EXISTS idx_iqb_target_level ON interview_question_bank(target_level);
CREATE INDEX IF NOT EXISTS idx_iqb_external_id ON interview_question_bank(external_id);
