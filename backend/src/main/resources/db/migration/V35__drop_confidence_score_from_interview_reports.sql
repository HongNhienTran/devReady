-- ==============================================================================
-- devReady Migration V35: Loại bỏ cột confidence_score dư thừa khỏi interview_reports
-- (Hệ thống thống nhất 5 tiêu chí: Chuyên môn, Giải quyết vấn đề, Giao tiếp, Độ tập trung, Tác phong)
-- ==============================================================================

ALTER TABLE IF EXISTS interview_reports
    DROP COLUMN IF EXISTS confidence_score;

