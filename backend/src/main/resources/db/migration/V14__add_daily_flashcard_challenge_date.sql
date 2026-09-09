-- Add the business date used to enforce one daily challenge per candidate.
ALTER TABLE flashcard_challenges
    ADD COLUMN IF NOT EXISTS challenge_date DATE;

UPDATE flashcard_challenges
SET challenge_date = (generated_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
WHERE challenge_date IS NULL;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM flashcard_challenges
        GROUP BY candidate_id, challenge_date
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'Duplicate flashcard challenges exist for the same candidate and date';
    END IF;
END $$;

ALTER TABLE flashcard_challenges
    ALTER COLUMN challenge_date SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM pg_constraint c
        JOIN pg_class t ON c.conrelid = t.oid
        WHERE c.conname = 'uk_flashcard_challenge_candidate_date'
          AND t.relname = 'flashcard_challenges'
    ) THEN
        ALTER TABLE flashcard_challenges
            ADD CONSTRAINT uk_flashcard_challenge_candidate_date
            UNIQUE (candidate_id, challenge_date);
    END IF;
END $$;
DO $$
BEGIN
    IF EXISTS (
        SELECT challenge_id
        FROM flashcard_attempts
        WHERE challenge_id IS NOT NULL
        GROUP BY challenge_id
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'Duplicate flashcard attempts exist for a challenge';
    END IF;
END $$;

ALTER TABLE flashcard_attempts
    ADD CONSTRAINT uk_flashcard_attempt_challenge
    UNIQUE (challenge_id);
