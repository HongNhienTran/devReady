-- V33__make_set_id_nullable_in_flashcards.sql
-- Cho phép set_id nhận giá trị NULL để lưu các thẻ flashcard lẻ độc lập mà không cần gán vào bộ flashcard

ALTER TABLE flashcards ALTER COLUMN set_id DROP NOT NULL;

