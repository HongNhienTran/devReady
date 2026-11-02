-- Migration V32: Bổ sung điểm đạt yêu cầu cho quizzes và xóa cột is_marked_for_review trong quiz_attempt_answers
ALTER TABLE quizzes ADD COLUMN IF NOT EXISTS passing_score INT NOT NULL DEFAULT 70;
ALTER TABLE quiz_attempt_answers DROP COLUMN IF EXISTS is_marked_for_review;
ALTER TABLE quiz_questions ALTER COLUMN quiz_id DROP NOT NULL;
