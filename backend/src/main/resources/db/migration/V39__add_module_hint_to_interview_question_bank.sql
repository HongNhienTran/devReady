-- ==============================================================================
-- devReady Migration V39: Lưu cột module_hint của file Excel Import Ngân hàng câu hỏi.
-- Cho phép NULL (cột tùy chọn); nếu có giá trị phải là một module phỏng vấn hợp lệ.
-- ==============================================================================

ALTER TABLE public.interview_question_bank
    ADD COLUMN IF NOT EXISTS module_hint VARCHAR(50);

ALTER TABLE public.interview_question_bank
    DROP CONSTRAINT IF EXISTS chk_iqb_module_hint;

ALTER TABLE public.interview_question_bank
    ADD CONSTRAINT chk_iqb_module_hint
        CHECK (module_hint IS NULL OR module_hint IN (
            'FUNDAMENTALS', 'PROBLEM_SOLVING', 'CODE_READING', 'DEBUGGING',
            'CODING', 'TESTING', 'PROJECT_EXPERIENCE', 'LEARNING_OWNERSHIP'));
