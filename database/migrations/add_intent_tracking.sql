-- Add intent tracking field to daily_journaling table
-- Run this migration in your database

-- Add only the selected_intent column
ALTER TABLE daily_journaling 
ADD COLUMN IF NOT EXISTS selected_intent VARCHAR(20) DEFAULT NULL;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_daily_journaling_intent 
ON daily_journaling(selected_intent) 
WHERE selected_intent IS NOT NULL;

-- Add check constraint for valid intent values
ALTER TABLE daily_journaling 
ADD CONSTRAINT check_selected_intent 
CHECK (selected_intent IN ('validation', 'challenge', 'exploration', 'growth') OR selected_intent IS NULL);

-- Add comment for documentation
COMMENT ON COLUMN daily_journaling.selected_intent IS 'Current prompt intent: validation, challenge, exploration, growth - rotates automatically';