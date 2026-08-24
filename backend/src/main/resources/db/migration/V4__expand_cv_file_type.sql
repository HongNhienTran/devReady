-- ==============================================================================
-- devReady Migration V4: Mở rộng độ dài cột file_type cho định dạng Word DOCX
-- ==============================================================================

ALTER TABLE cvs 
ALTER COLUMN file_type TYPE VARCHAR(150);
