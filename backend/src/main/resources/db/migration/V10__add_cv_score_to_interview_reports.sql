-- ==============================================================================
-- devReady Migration V10: Bổ sung điểm đánh giá CV vào Báo cáo Phỏng vấn STAR
-- ==============================================================================

ALTER TABLE interview_reports
ADD COLUMN IF NOT EXISTS cv_score REAL DEFAULT NULL,
ADD COLUMN IF NOT EXISTS cv_match_details TEXT DEFAULT NULL;
