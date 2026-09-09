-- V15: Migrate FlashcardAttempt and FlashcardAttemptItem primary keys to BIGINT IDENTITY to match Entity model
ALTER TABLE IF EXISTS flashcard_attempt_items DROP CONSTRAINT IF EXISTS fk_flashcard_attempt_items_flashcard_attempts;
ALTER TABLE IF EXISTS flashcard_attempt_items DROP CONSTRAINT IF EXISTS flashcard_attempt_items_attempt_id_fkey;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'flashcard_attempts' AND column_name = 'id' AND data_type = 'uuid'
    ) THEN
        ALTER TABLE flashcard_attempts DROP CONSTRAINT IF EXISTS flashcard_attempts_pkey CASCADE;
        ALTER TABLE flashcard_attempts DROP COLUMN id CASCADE;
        ALTER TABLE flashcard_attempts ADD COLUMN id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY;
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'flashcard_attempt_items' AND column_name = 'id' AND data_type = 'uuid'
    ) THEN
        ALTER TABLE flashcard_attempt_items DROP CONSTRAINT IF EXISTS flashcard_attempt_items_pkey CASCADE;
        ALTER TABLE flashcard_attempt_items DROP COLUMN id CASCADE;
        ALTER TABLE flashcard_attempt_items ADD COLUMN id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY;

        ALTER TABLE flashcard_attempt_items DROP COLUMN IF EXISTS attempt_id CASCADE;
        ALTER TABLE flashcard_attempt_items ADD COLUMN attempt_id BIGINT NOT NULL;
    END IF;
END $$;

ALTER TABLE flashcard_attempt_items DROP CONSTRAINT IF EXISTS fk_flashcard_attempt_items_flashcard_attempts;
ALTER TABLE flashcard_attempt_items ADD CONSTRAINT fk_flashcard_attempt_items_flashcard_attempts 
    FOREIGN KEY (attempt_id) REFERENCES flashcard_attempts(id) ON DELETE CASCADE;
