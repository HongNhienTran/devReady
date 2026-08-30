-- =========================================================================
-- V9__add_structured_content_to_cv_data.sql
-- Thêm cột structured_content để hỗ trợ Trình chỉnh sửa CV trực tiếp trên Web
-- =========================================================================

ALTER TABLE cv_data ADD COLUMN IF NOT EXISTS structured_content TEXT;
