-- Migration V26: Bổ sung cờ is_reserve cho bảng interview_questions để hỗ trợ pre-fetch câu hỏi dự phòng
ALTER TABLE interview_questions
ADD COLUMN IF NOT EXISTS is_reserve BOOLEAN NOT NULL DEFAULT FALSE;
