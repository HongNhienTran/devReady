-- Migration V20: Drop redundant career_goal column from candidates table
ALTER TABLE candidates DROP COLUMN IF EXISTS career_goal;
