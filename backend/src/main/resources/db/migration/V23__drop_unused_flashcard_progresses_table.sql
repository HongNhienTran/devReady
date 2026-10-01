-- V23__drop_unused_flashcard_progresses_table.sql
-- Drop table flashcard_progresses as learning progress is tracked via flashcard_attempts and flashcard_attempt_items

DROP TABLE IF EXISTS flashcard_progresses CASCADE;
