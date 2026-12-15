-- Phỏng vấn lại một phiên cũ với đúng bộ câu hỏi (Fixed Replay)
ALTER TABLE interview_sessions
    ADD COLUMN IF NOT EXISTS is_fixed_questions BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS source_session_id UUID NULL;
