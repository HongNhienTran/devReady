-- Restore the one-attempt-per-challenge invariant required by the daily challenge insert query.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM flashcard_attempts
        WHERE challenge_id IS NOT NULL
        GROUP BY challenge_id
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'Duplicate flashcard attempts exist for a challenge';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint c
        JOIN pg_class t ON c.conrelid = t.oid
        WHERE c.conname = 'uk_flashcard_attempt_challenge'
          AND t.relname = 'flashcard_attempts'
    ) THEN
        ALTER TABLE flashcard_attempts
            ADD CONSTRAINT uk_flashcard_attempt_challenge UNIQUE (challenge_id);
    END IF;
END $$;
