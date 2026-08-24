-- ==============================================================================
-- devReady Migration V3: Bổ sung các trường chi tiết cho phân tích CV chuẩn ATS
-- ==============================================================================

-- 1. Bổ sung dung lượng file vào bảng CVS
ALTER TABLE cvs 
ADD COLUMN IF NOT EXISTS file_size BIGINT DEFAULT 0;

-- 2. Bổ sung nội dung text bóc tách nguyên bản vào bảng CV_DATA
ALTER TABLE cv_data 
ADD COLUMN IF NOT EXISTS extracted_text TEXT;

-- 3. Bổ sung điểm số 4 tiêu chí ATS và thông tin vị trí mục tiêu vào bảng CV_ANALYSES
ALTER TABLE cv_analyses 
ADD COLUMN IF NOT EXISTS target_position VARCHAR(100),
ADD COLUMN IF NOT EXISTS target_level VARCHAR(50),
ADD COLUMN IF NOT EXISTS target_tech_stack TEXT,
ADD COLUMN IF NOT EXISTS format_score REAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS skills_score REAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS experience_score REAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS impact_score REAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS detailed_feedback JSONB;
