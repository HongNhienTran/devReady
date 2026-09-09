-- Keep one item per attempt and flashcard before enforcing the business invariant.
-- When duplicate ratings disagree, retain the mastered value (FALSE) first.
DELETE FROM flashcard_attempt_items
WHERE id IN (
    SELECT id
    FROM (
        SELECT id,
               ROW_NUMBER() OVER (
                   PARTITION BY attempt_id, flashcard_id
                   ORDER BY is_difficult ASC, id
               ) AS duplicate_number
        FROM flashcard_attempt_items
    ) duplicates
    WHERE duplicate_number > 1
);

ALTER TABLE flashcard_attempt_items
    ADD CONSTRAINT uq_flashcard_attempt_items_attempt_flashcard
    UNIQUE (attempt_id, flashcard_id);