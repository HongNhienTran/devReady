-- ==============================================================================
-- devReady Migration V25: Bổ sung trường job_description cho bảng cv_analyses
-- ==============================================================================

ALTER TABLE cv_analyses 
ADD COLUMN IF NOT EXISTS job_description TEXT;
