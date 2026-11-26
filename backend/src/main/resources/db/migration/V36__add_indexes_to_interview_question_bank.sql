-- ==============================================================================
-- devReady Migration V36: Bổ sung Index tối ưu phân trang & bộ lọc quản trị
-- cho bảng interview_question_bank (khôi phục & mở rộng sau khi V19 recreate bảng)
-- ==============================================================================

-- 1. Index phục vụ sắp xếp ổn định khi phân trang Admin (created_at DESC, id DESC)
CREATE INDEX IF NOT EXISTS idx_iqb_created_at_id_desc
    ON public.interview_question_bank (created_at DESC, id DESC);

-- 2. Index cho lọc và truy vấn danh mục (category & LOWER(category))
CREATE INDEX IF NOT EXISTS idx_iqb_category
    ON public.interview_question_bank (category);

CREATE INDEX IF NOT EXISTS idx_iqb_category_lower
    ON public.interview_question_bank (LOWER(category));

-- 3. Index cho lọc cấp độ (target_level & UPPER(target_level))
CREATE INDEX IF NOT EXISTS idx_iqb_target_level
    ON public.interview_question_bank (target_level);

CREATE INDEX IF NOT EXISTS idx_iqb_target_level_upper
    ON public.interview_question_bank (UPPER(target_level));

-- 4. Index cho lọc loại câu hỏi (UPPER(question_type))
CREATE INDEX IF NOT EXISTS idx_iqb_question_type_upper
    ON public.interview_question_bank (UPPER(question_type));

-- 5. Composite Index kết hợp bộ lọc thường gặp & sắp xếp phân trang ổn định
CREATE INDEX IF NOT EXISTS idx_iqb_level_category_created_id
    ON public.interview_question_bank (UPPER(target_level), LOWER(category), created_at DESC, id DESC);
