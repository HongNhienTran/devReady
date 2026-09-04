-- Normalize the legacy V1 learning progress table to the candidate-keyed design.
ALTER TABLE IF EXISTS learning_progresses RENAME TO learning_progress;

ALTER TABLE learning_progress DROP CONSTRAINT IF EXISTS learning_progresses_pkey;
ALTER TABLE learning_progress DROP COLUMN IF EXISTS id;
UPDATE learning_progress SET streak = 0 WHERE streak IS NULL;
UPDATE learning_progress SET total_flashcards = 0 WHERE total_flashcards IS NULL;
UPDATE learning_progress SET total_quizzes = 0 WHERE total_quizzes IS NULL;
UPDATE learning_progress SET total_interviews = 0 WHERE total_interviews IS NULL;
UPDATE learning_progress SET updated_at = NOW() WHERE updated_at IS NULL;
ALTER TABLE learning_progress ALTER COLUMN candidate_id SET NOT NULL;
ALTER TABLE learning_progress ALTER COLUMN streak SET DEFAULT 0;
ALTER TABLE learning_progress ALTER COLUMN streak SET NOT NULL;
ALTER TABLE learning_progress ALTER COLUMN total_flashcards SET DEFAULT 0;
ALTER TABLE learning_progress ALTER COLUMN total_flashcards SET NOT NULL;
ALTER TABLE learning_progress ALTER COLUMN total_quizzes SET DEFAULT 0;
ALTER TABLE learning_progress ALTER COLUMN total_quizzes SET NOT NULL;
ALTER TABLE learning_progress ALTER COLUMN total_interviews SET DEFAULT 0;
ALTER TABLE learning_progress ALTER COLUMN total_interviews SET NOT NULL;
ALTER TABLE learning_progress ADD CONSTRAINT learning_progress_pkey PRIMARY KEY (candidate_id);
