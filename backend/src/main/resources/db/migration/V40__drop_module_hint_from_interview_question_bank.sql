-- ==============================================================================
-- devReady Migration V40: Bỏ cột module_hint của Ngân hàng câu hỏi.
-- Module phỏng vấn được phân loại trong mã nguồn (InterviewQuestionBankService.classifyQuestionModule),
-- không lưu trong CSDL. Dữ liệu module_hint hiện có sẽ bị xóa cùng cột.
-- ==============================================================================

ALTER TABLE public.interview_question_bank
    DROP CONSTRAINT IF EXISTS chk_iqb_module_hint;

ALTER TABLE public.interview_question_bank
    DROP COLUMN IF EXISTS module_hint;
