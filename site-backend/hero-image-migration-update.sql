-- Database Migration for Hero Image Feature (Update Existing Table)
-- Run this SQL script if hero_images table already exists

-- Add new columns if they don't exist
ALTER TABLE hero_images 
  ADD COLUMN IF NOT EXISTS is_primary BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- Update existing records to have sort_order
UPDATE hero_images SET sort_order = id WHERE sort_order IS NULL OR sort_order = 0;

-- Set first image as primary if no primary exists
UPDATE hero_images 
SET is_primary = TRUE 
WHERE id = (SELECT MIN(id) FROM hero_images) 
  AND NOT EXISTS (SELECT 1 FROM hero_images WHERE is_primary = TRUE);

-- Drop unique constraint on image_url if it exists (to allow multiple images)
ALTER TABLE hero_images DROP CONSTRAINT IF EXISTS hero_images_image_url_key;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_hero_images_primary ON hero_images(is_primary) WHERE is_primary = TRUE;
CREATE INDEX IF NOT EXISTS idx_hero_images_sort_order ON hero_images(sort_order);
CREATE INDEX IF NOT EXISTS idx_hero_images_updated_at ON hero_images(updated_at DESC);

-- Verify the changes
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'hero_images'
ORDER BY ordinal_position;

