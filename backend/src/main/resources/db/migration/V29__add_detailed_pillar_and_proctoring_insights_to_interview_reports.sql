-- ==============================================================================
-- devReady Migration V29: Bổ sung chi tiết nhận định năng lực và tác phong cho Báo cáo phỏng vấn
-- ==============================================================================

ALTER TABLE interview_reports
ADD COLUMN IF NOT EXISTS technical_details TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS technical_tip TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS problem_solving_details TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS problem_solving_tip TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS communication_details TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS communication_tip TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS focus_details TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS focus_tip TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS attire_details TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS attire_tip TEXT DEFAULT NULL;
