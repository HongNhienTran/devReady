-- ==============================================================================
-- devReady Migration V5: Bổ sung các trường chi tiết kết quả phân tích AI ATS cho CV_ANALYSES
-- ==============================================================================

ALTER TABLE cv_analyses 
ADD COLUMN IF NOT EXISTS matched_skills TEXT,
ADD COLUMN IF NOT EXISTS missing_skills TEXT,
ADD COLUMN IF NOT EXISTS suggested_job VARCHAR(150),
ADD COLUMN IF NOT EXISTS cosine_score REAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS tech_match_percentage REAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS bullet_point_rewrites TEXT,
ADD COLUMN IF NOT EXISTS suggested_questions TEXT,
ADD COLUMN IF NOT EXISTS match_level VARCHAR(20) DEFAULT 'MEDIUM';
