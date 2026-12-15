-- ==============================================================================
-- devReady Migration V38: Lưu độ khó thực tế cho từng câu hỏi trong phiên phỏng vấn.
--
-- Luồng nâng/hạ độ khó thích ứng dùng cột này làm nguồn dữ liệu chính thay vì
-- đọc hậu tố "(Trung bình)" / "(Nâng cao)" trong category.
-- Dữ liệu cũ để NULL (không suy đoán): câu không rõ độ khó sẽ được giữ nguyên.
-- ==============================================================================

ALTER TABLE public.interview_questions
    ADD COLUMN IF NOT EXISTS difficulty_level VARCHAR(20);

ALTER TABLE public.interview_questions
    DROP CONSTRAINT IF EXISTS chk_iq_difficulty_level;

ALTER TABLE public.interview_questions
    ADD CONSTRAINT chk_iq_difficulty_level
        CHECK (difficulty_level IS NULL OR difficulty_level IN ('BASIC', 'INTERMEDIATE', 'ADVANCED'));
