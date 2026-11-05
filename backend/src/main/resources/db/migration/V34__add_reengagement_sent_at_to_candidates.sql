-- Thêm cột ghi nhận thời điểm gửi email kích cầu cho ứng viên
ALTER TABLE candidates 
ADD COLUMN IF NOT EXISTS reengagement_sent_at TIMESTAMPTZ;

