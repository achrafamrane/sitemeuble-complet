-- Migration: Add meta_pixels table and order tracking fields
-- Date: 2026-11-03

-- 1. Create table meta_pixels
CREATE TABLE IF NOT EXISTS "meta_pixels" (
    "id" BIGSERIAL PRIMARY KEY,
    "pixel_id" VARCHAR(50) NOT NULL UNIQUE,
    "access_token" TEXT NOT NULL,
    "label" VARCHAR(100) NOT NULL,
    "test_event_code" VARCHAR(50) NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "is_default" BOOLEAN NOT NULL DEFAULT FALSE,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_meta_pixels_active" ON "meta_pixels" ("pixel_id", "is_active");
CREATE UNIQUE INDEX IF NOT EXISTS "idx_meta_pixels_single_default" ON "meta_pixels" ("is_default") WHERE "is_default" = TRUE;

-- 2. Alter orders table to store the meta_pixel_id used and timestamp of CAPI transmission
ALTER TABLE "orders"
    ADD COLUMN IF NOT EXISTS "meta_pixel_id" VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS "capi_sent_at" TIMESTAMP(6) NULL;

CREATE INDEX IF NOT EXISTS "idx_orders_capi_sent" ON "orders" ("meta_pixel_id", "capi_sent_at");
