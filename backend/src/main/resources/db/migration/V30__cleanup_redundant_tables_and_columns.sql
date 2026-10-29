-- ==============================================================================
-- devReady Migration V30: Dọn dẹp toàn diện các Bảng và Cột dư thừa không còn sử dụng
-- ==============================================================================

-- 1. Xóa ràng buộc khóa ngoại / unique liên quan đến flashcard_challenges trước khi xóa cột & bảng
ALTER TABLE IF EXISTS flashcard_attempts
    DROP CONSTRAINT IF EXISTS fk_flashcard_attempts_challenge,
    DROP CONSTRAINT IF EXISTS uk_flashcard_attempt_challenge,
    DROP COLUMN IF EXISTS challenge_id CASCADE;

-- 2. Xóa các Bảng (Tables) dư thừa không còn Entity trong mã nguồn
DROP TABLE IF EXISTS admins CASCADE;
DROP TABLE IF EXISTS flashcard_challenges CASCADE;
DROP TABLE IF EXISTS flashcard_set_id_mapping CASCADE;
DROP TABLE IF EXISTS flashcard_id_mapping CASCADE;
DROP TABLE IF EXISTS flashcard_challenge_id_mapping CASCADE;

-- 3. Dọn dẹp các cột dư thừa trong phân hệ Phỏng vấn (Interview Module)
ALTER TABLE IF EXISTS interview_sessions
    DROP COLUMN IF EXISTS career;

ALTER TABLE IF EXISTS interview_answers
    DROP COLUMN IF EXISTS content,
    DROP COLUMN IF EXISTS video_url,
    DROP COLUMN IF EXISTS audio_url,
    DROP COLUMN IF EXISTS polished_answer,
    DROP COLUMN IF EXISTS key_improvements;

ALTER TABLE IF EXISTS interview_reports
    DROP COLUMN IF EXISTS knowledge_score,
    DROP COLUMN IF EXISTS feedback,
    DROP COLUMN IF EXISTS sample_answers,
    DROP COLUMN IF EXISTS star_breakdown,
    DROP COLUMN IF EXISTS action_plan,
    DROP COLUMN IF EXISTS recommended_resources;

ALTER TABLE IF EXISTS interview_question_bank
    DROP COLUMN IF EXISTS question_number,
    DROP COLUMN IF EXISTS answer_summary;

-- 4. Dọn dẹp các cột dư thừa trong phân hệ Hồ sơ CV & Ứng viên (Resume & Candidate Modules)
ALTER TABLE IF EXISTS candidates
    DROP COLUMN IF EXISTS career_goal;

ALTER TABLE IF EXISTS cv_data
    DROP COLUMN IF EXISTS education;

ALTER TABLE IF EXISTS cv_analyses
    DROP COLUMN IF EXISTS detailed_feedback;

-- 5. Dọn dẹp các cột dư thừa trong phân hệ Ôn luyện (Flashcard & Quiz Modules)
ALTER TABLE IF EXISTS flashcard_sets
    DROP COLUMN IF EXISTS technology,
    DROP COLUMN IF EXISTS level,
    DROP COLUMN IF EXISTS created_at,
    DROP COLUMN IF EXISTS updated_at;

ALTER TABLE IF EXISTS flashcards
    DROP COLUMN IF EXISTS code_example,
    DROP COLUMN IF EXISTS created_at;

ALTER TABLE IF EXISTS quiz_questions
    DROP COLUMN IF EXISTS explanation;

