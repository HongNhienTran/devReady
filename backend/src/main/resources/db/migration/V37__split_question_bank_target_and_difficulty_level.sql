-- ==============================================================================
-- devReady Migration V37: Tách cấp bậc (target_level) và độ khó (difficulty_level)
-- cho bảng interview_question_bank.
--
-- Trước đây cột target_level chứa lẫn cả cấp bậc (INTERN/FRESHER) lẫn độ khó
-- (CƠ BẢN/TRUNG BÌNH/NÂNG CAO, BASIC/INTERMEDIATE/ADVANCED...).
-- Mapping dữ liệu cũ:
--   CƠ BẢN / BASIC              -> target_level = INTERN,  difficulty_level = BASIC
--   TRUNG BÌNH / INTERMEDIATE   -> target_level = FRESHER, difficulty_level = INTERMEDIATE
--   NÂNG CAO / ADVANCED         -> target_level = FRESHER, difficulty_level = ADVANCED
--   INTERN                      -> target_level = INTERN,  difficulty_level = BASIC
--   FRESHER                     -> target_level = FRESHER, difficulty_level = INTERMEDIATE
--   (NULL / không nhận diện)    -> target_level = INTERN,  difficulty_level = BASIC
-- ==============================================================================

-- 1. Thêm cột độ khó (tạm thời cho phép NULL để backfill dữ liệu cũ)
ALTER TABLE public.interview_question_bank
    ADD COLUMN IF NOT EXISTS difficulty_level VARCHAR(20);

-- 2. Backfill dữ liệu dựa trên khóa chuẩn hóa:
--    - NORMALIZE(..., NFC) gom các ký tự Unicode tổ hợp NFD (từ Excel/macOS) về dựng sẵn NFC
--    - TRANSLATE chuyển toàn bộ bảng chữ cái tiếng Việt có dấu sang ASCII trước khi UPPER
WITH normalized AS (
    SELECT id,
           TRIM(REGEXP_REPLACE(
               UPPER(TRANSLATE(
                   NORMALIZE(COALESCE(TRIM(target_level), ''), NFC),
                   'áàảãạăắằẳẵặâấầẩẫậđéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬĐÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴ',
                   'aaaaaaaaaaaaaaaaadeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyAAAAAAAAAAAAAAAAADEEEEEEEEEEEIIIIIOOOOOOOOOOOOOOOOOUUUUUUUUUUUYYYYY'
               )),
               '[\s_\-]+', ' ', 'g')) AS level_key,
           UPPER(COALESCE(TRIM(difficulty_level), '')) AS existing_diff
    FROM public.interview_question_bank
)
UPDATE public.interview_question_bank q
SET difficulty_level = CASE
        WHEN n.existing_diff IN ('BASIC', 'INTERMEDIATE', 'ADVANCED') THEN n.existing_diff
        WHEN n.level_key IN ('NANG CAO', 'ADVANCED', 'HARD', 'KHO', 'JUNIOR')
             OR n.level_key LIKE '%NANG CAO%' OR n.level_key LIKE '%ADVANCED%' THEN 'ADVANCED'
        WHEN n.level_key IN ('TRUNG BINH', 'INTERMEDIATE', 'MEDIUM', 'KHA', 'FRESHER')
             OR n.level_key LIKE '%TRUNG BINH%' OR n.level_key LIKE '%INTERMEDIATE%' THEN 'INTERMEDIATE'
        WHEN n.level_key IN ('CO BAN', 'BASIC', 'BEGINNER', 'EASY', 'DE', 'INTERN')
             OR n.level_key LIKE '%CO BAN%' OR n.level_key LIKE '%BASIC%' THEN 'BASIC'
        ELSE 'BASIC'
    END,
    target_level = CASE
        WHEN n.level_key IN ('INTERN', 'FRESHER') AND n.existing_diff IN ('BASIC', 'INTERMEDIATE', 'ADVANCED') THEN n.level_key
        WHEN n.level_key IN ('TRUNG BINH', 'INTERMEDIATE', 'MEDIUM', 'KHA', 'FRESHER',
                             'NANG CAO', 'ADVANCED', 'HARD', 'KHO', 'JUNIOR')
             OR n.level_key LIKE '%FRESHER%'
             OR n.level_key LIKE '%TRUNG BINH%' OR n.level_key LIKE '%INTERMEDIATE%'
             OR n.level_key LIKE '%NANG CAO%' OR n.level_key LIKE '%ADVANCED%' THEN 'FRESHER'
        WHEN n.level_key IN ('CO BAN', 'BASIC', 'BEGINNER', 'EASY', 'DE', 'INTERN') THEN 'INTERN'
        ELSE 'INTERN'
    END
FROM normalized n
WHERE q.id = n.id;

-- 3. Gỡ các index phụ thuộc UPPER(target_level) cũ trước khi đổi kiểu cột
DROP INDEX IF EXISTS public.idx_iqb_target_level_upper;
DROP INDEX IF EXISTS public.idx_iqb_level_category_created_id;

-- 4. Áp ràng buộc kiểu & giá trị chuẩn cho 2 cột
ALTER TABLE public.interview_question_bank
    ALTER COLUMN target_level TYPE VARCHAR(20),
    ALTER COLUMN target_level SET NOT NULL,
    ALTER COLUMN difficulty_level SET DEFAULT 'BASIC',
    ALTER COLUMN difficulty_level SET NOT NULL;

ALTER TABLE public.interview_question_bank
    DROP CONSTRAINT IF EXISTS chk_iqb_target_level,
    DROP CONSTRAINT IF EXISTS chk_iqb_difficulty_level;

ALTER TABLE public.interview_question_bank
    ADD CONSTRAINT chk_iqb_target_level
        CHECK (target_level IN ('INTERN', 'FRESHER')),
    ADD CONSTRAINT chk_iqb_difficulty_level
        CHECK (difficulty_level IN ('BASIC', 'INTERMEDIATE', 'ADVANCED'));

-- 5. Tạo Index phục vụ chọn câu hỏi phỏng vấn & bộ lọc quản trị
CREATE INDEX IF NOT EXISTS idx_iqb_target_level
    ON public.interview_question_bank (target_level);

CREATE INDEX IF NOT EXISTS idx_iqb_difficulty_level
    ON public.interview_question_bank (difficulty_level);

CREATE INDEX IF NOT EXISTS idx_iqb_target_difficulty
    ON public.interview_question_bank (target_level, difficulty_level);

CREATE INDEX IF NOT EXISTS idx_iqb_level_difficulty_category_created_id
    ON public.interview_question_bank (target_level, difficulty_level, LOWER(category), created_at DESC, id DESC);
