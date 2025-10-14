-- Database Migration for Promotion Scope System
-- Run this SQL script to update the database schema

-- 1. Add promotion_scope column if it doesn't exist
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS promotion_scope VARCHAR(50);

-- 2. Set default scope for existing records
UPDATE promotions SET promotion_scope = 'ALL_PRODUCTS' WHERE promotion_scope IS NULL;

-- 3. Create junction table for promotion-category relationships
CREATE TABLE IF NOT EXISTS promotion_categories (
    promotion_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    PRIMARY KEY (promotion_id, category_id),
    FOREIGN KEY (promotion_id) REFERENCES promotions(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- 4. Create junction table for promotion-product relationships
CREATE TABLE IF NOT EXISTS promotion_products (
    promotion_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    PRIMARY KEY (promotion_id, product_id),
    FOREIGN KEY (promotion_id) REFERENCES promotions(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 5. Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_promotions_scope ON promotions(promotion_scope);
CREATE INDEX IF NOT EXISTS idx_promotions_active ON promotions(is_active);
CREATE INDEX IF NOT EXISTS idx_promotions_dates ON promotions(valid_from, valid_until);

-- 6. Verify the changes
SELECT 
    column_name, 
    data_type, 
    is_nullable 
FROM information_schema.columns 
WHERE table_name = 'promotions' 
AND column_name IN ('promotion_scope', 'min_order_amount');

-- 7. Check existing promotions
SELECT id, title, promotion_scope, is_active 
FROM promotions 
LIMIT 5;

-- 8. Create client_service table
CREATE TABLE IF NOT EXISTS client_service (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(200) NOT NULL,
    address TEXT NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    working_days VARCHAR(100) NOT NULL,
    working_hours VARCHAR(20) NOT NULL,
    logo_url VARCHAR(500),
    logo_alt_text VARCHAR(200),
    experience_years INT DEFAULT 0,
    experience_description TEXT,
    facebook_url VARCHAR(500),
    instagram_url VARCHAR(500),
    twitter_url VARCHAR(500),
    linkedin_url VARCHAR(500),
    youtube_url VARCHAR(500),
    website_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_company_name (company_name),
    UNIQUE KEY unique_email (email),
    UNIQUE KEY unique_phone (phone)
);

-- 9. Add indexes for client_service table
CREATE INDEX IF NOT EXISTS idx_client_service_active ON client_service(is_active);
CREATE INDEX IF NOT EXISTS idx_client_service_company ON client_service(company_name);
CREATE INDEX IF NOT EXISTS idx_client_service_email ON client_service(email);
CREATE INDEX IF NOT EXISTS idx_client_service_phone ON client_service(phone);
CREATE INDEX IF NOT EXISTS idx_client_service_experience ON client_service(experience_years);