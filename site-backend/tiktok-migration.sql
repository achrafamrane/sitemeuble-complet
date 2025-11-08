-- Migration to add TikTok URL column to client_service table
-- Run this SQL script to add TikTok support

-- Add tiktok_url column if it doesn't exist
ALTER TABLE client_service ADD COLUMN IF NOT EXISTS tiktok_url VARCHAR(500);

-- Verify the change
SELECT 
    column_name, 
    data_type, 
    is_nullable 
FROM information_schema.columns 
WHERE table_name = 'client_service' 
AND column_name = 'tiktok_url';

