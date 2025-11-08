-- Database Migration for Hero Image Feature (Multiple Images Support)
-- Run this SQL script to create/update the hero_images table

-- Drop existing table if it exists (for migration)
DROP TABLE IF EXISTS hero_images CASCADE;

-- Create hero_images table with support for multiple images
CREATE TABLE hero_images (
    id BIGSERIAL PRIMARY KEY,
    image_url VARCHAR(500) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_hero_images_primary ON hero_images(is_primary) WHERE is_primary = TRUE;
CREATE INDEX IF NOT EXISTS idx_hero_images_sort_order ON hero_images(sort_order);
CREATE INDEX IF NOT EXISTS idx_hero_images_updated_at ON hero_images(updated_at DESC);

-- Add trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_hero_images_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_hero_images_updated_at
    BEFORE UPDATE ON hero_images
    FOR EACH ROW
    EXECUTE FUNCTION update_hero_images_updated_at();

-- Verify the table was created
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'hero_images'
ORDER BY ordinal_position;

