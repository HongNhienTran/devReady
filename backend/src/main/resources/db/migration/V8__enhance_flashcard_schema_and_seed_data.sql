-- =========================================================================
-- V8__enhance_flashcard_schema_and_seed_data.sql
-- Chỉ giữ các cột thực sự tồn tại trong entity của FlashcardSet / Flashcard
-- =========================================================================

-- 1. Bổ sung cột tối thiểu cho bảng flashcard_sets
ALTER TABLE flashcard_sets ADD COLUMN IF NOT EXISTS target_position VARCHAR(50) DEFAULT 'ALL';
ALTER TABLE flashcard_sets ADD COLUMN IF NOT EXISTS total INT DEFAULT 0;

-- 2. Bổ sung cột tối thiểu cho bảng flashcards
ALTER TABLE flashcards ADD COLUMN IF NOT EXISTS sort_order INT DEFAULT 0;

-- 3. Index hỗ trợ lọc theo vị trí / set
CREATE INDEX IF NOT EXISTS idx_flashcard_sets_target_position ON flashcard_sets(target_position);
CREATE INDEX IF NOT EXISTS idx_flashcards_set_id ON flashcards(set_id);

-- =========================================================================
-- 4. SEED DATA
-- =========================================================================

INSERT INTO flashcard_sets (id, title, topic, target_position, total)
VALUES
('11111111-1111-1111-1111-111111111001', 'JavaScript - Array Methods', 'JavaScript', 'FRONTEND_DEVELOPER', 3),
('11111111-1111-1111-1111-111111111002', 'JavaScript - Functions', 'JavaScript', 'FRONTEND_DEVELOPER', 2),
('11111111-1111-1111-1111-111111111003', 'JavaScript - Async', 'JavaScript', 'FRONTEND_DEVELOPER', 2)
ON CONFLICT (id) DO NOTHING;

INSERT INTO flashcards (id, set_id, term, definition, sort_order)
VALUES
('11111111-1111-1111-2111-000000000001', '11111111-1111-1111-1111-111111111001', 'Array.prototype.filter() làm gì?', 'filter() tạo ra mảng mới chứa các phần tử thoả điều kiện và không làm thay đổi mảng gốc.', 1),
('11111111-1111-1111-2111-000000000002', '11111111-1111-1111-1111-111111111001', 'Array.prototype.map() dùng để làm gì?', 'map() biến đổi từng phần tử và trả về một mảng mới có cùng số lượng phần tử.', 2),
('11111111-1111-1111-2111-000000000003', '11111111-1111-1111-1111-111111111001', 'Array.prototype.reduce() dùng cho mục đích nào?', 'reduce() gom các phần tử thành một giá trị duy nhất bằng cách lặp qua toàn bộ mảng.', 3),
('11111111-1111-1111-2111-000000000004', '11111111-1111-1111-1111-111111111002', 'Parameter mặc định trong function được áp dụng khi nào?', 'Khi argument truyền vào là undefined, function sẽ dùng giá trị mặc định.', 1),
('11111111-1111-1111-2111-000000000005', '11111111-1111-1111-1111-111111111002', 'Rest parameter (...) dùng để làm gì?', 'Thu thập các tham số dư thành một mảng để xử lý linh hoạt.', 2),
('11111111-1111-1111-2111-000000000006', '11111111-1111-1111-1111-111111111003', 'Promise có những trạng thái nào?', 'Promise có ba trạng thái: pending, fulfilled, rejected.', 1),
('11111111-1111-1111-2111-000000000007', '11111111-1111-1111-1111-111111111003', 'async/await giúp giải quyết vấn đề gì?', 'Giúp viết code bất đồng bộ theo kiểu đồng bộ, dễ đọc và dễ xử lý lỗi hơn với try/catch.', 2)
ON CONFLICT (id) DO NOTHING;
-- =========================================================================
-- 5. FOREIGN KEY CONSTRAINTS
-- =========================================================================

-- Khóa ngoại từ bảng flashcards trỏ về flashcard_sets
ALTER TABLE flashcards
ADD CONSTRAINT fk_flashcards_set_id 
FOREIGN KEY (set_id) 
REFERENCES flashcard_sets(id) 
ON DELETE CASCADE;

-- Khóa ngoại từ bảng flashcard_attempts trỏ về flashcards (cho last_flashcard)
ALTER TABLE flashcard_attempts
ADD CONSTRAINT fk_flashcard_attempts_last_flashcard 
FOREIGN KEY (last_flashcard) 
REFERENCES flashcards(id) 
ON DELETE SET NULL;

-- Khóa ngoại từ bảng flashcard_attempts trỏ về flashcard_sets 
ALTER TABLE flashcard_attempts
ADD CONSTRAINT fk_flashcard_attempts_set_id 
FOREIGN KEY (flashcard_set_id) 
REFERENCES flashcard_sets(id) 
ON DELETE SET NULL;

-- Khóa ngoại từ bảng flashcard_attempt_items  trỏ về flashcard_attempts 
ALTER TABLE flashcard_attempt_items
ADD CONSTRAINT fk_flashcard_attempt_items_flashcard_attempts 
FOREIGN KEY (attempt_id) 
REFERENCES flashcard_attempts(id) 
ON DELETE CASCADE;

-- Khóa ngoại từ bảng flashcard_attempts trỏ về cadidate 
ALTER TABLE flashcard_attempts
ADD CONSTRAINT fk_flashcard_attempts_candidates 
FOREIGN KEY (candidate_id) 
REFERENCES candidates(id) 
ON DELETE CASCADE;

-- Khóa ngoại từ bảng flashcard_attempt_items trỏ về flashcards 
ALTER TABLE flashcard_attempt_items
ADD CONSTRAINT fk_flashcard_attempt_items_flashcards 
FOREIGN KEY (flashcard_id) 
REFERENCES flashcards(id) 
ON DELETE CASCADE;