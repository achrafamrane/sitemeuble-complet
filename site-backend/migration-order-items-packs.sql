-- Migration SQL for order_items table to support packs
-- Run this script against your PostgreSQL database
-- This will allow order_items to have either a product_id OR a pack_id (but not both)

-- Step 1: Drop the NOT NULL constraint on product_id
ALTER TABLE order_items ALTER COLUMN product_id DROP NOT NULL;

-- Step 2: Add pack_id column if it doesn't exist
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS pack_id BIGINT;

-- Step 3: Add foreign key constraint for pack_id
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_order_items_pack' 
        AND table_name = 'order_items'
    ) THEN
        ALTER TABLE order_items 
        ADD CONSTRAINT fk_order_items_pack 
        FOREIGN KEY (pack_id) REFERENCES packs(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Step 4: Add check constraint to ensure either product_id or pack_id is set (but not both)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'chk_order_item_product_or_pack' 
        AND table_name = 'order_items'
    ) THEN
        ALTER TABLE order_items 
        ADD CONSTRAINT chk_order_item_product_or_pack 
        CHECK (
            (product_id IS NOT NULL AND pack_id IS NULL) OR 
            (product_id IS NULL AND pack_id IS NOT NULL)
        );
    END IF;
END $$;

-- Step 5: Add index for pack_id for better query performance
CREATE INDEX IF NOT EXISTS idx_order_items_pack_id ON order_items(pack_id);

-- Step 6: Verify the changes
SELECT 
    column_name, 
    data_type, 
    is_nullable 
FROM information_schema.columns 
WHERE table_name = 'order_items' 
AND column_name IN ('product_id', 'pack_id');

-- Verification query to check constraints
SELECT 
    constraint_name, 
    constraint_type 
FROM information_schema.table_constraints 
WHERE table_name = 'order_items' 
AND constraint_name IN ('fk_order_items_pack', 'chk_order_item_product_or_pack');

