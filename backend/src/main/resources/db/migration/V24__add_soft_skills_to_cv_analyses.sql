-- ==============================================================================
-- devReady Migration V24: Bổ sung các trường kỹ năng mềm (Soft Skills) cho cv_analyses
-- ==============================================================================

ALTER TABLE cv_analyses 
ADD COLUMN IF NOT EXISTS matched_soft_skills TEXT,
ADD COLUMN IF NOT EXISTS missing_soft_skills TEXT;
