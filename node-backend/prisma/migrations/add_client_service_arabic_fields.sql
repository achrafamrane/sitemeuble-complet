ALTER TABLE "client_service" ADD COLUMN IF NOT EXISTS "company_name_ar" VARCHAR(200);
ALTER TABLE "client_service" ADD COLUMN IF NOT EXISTS "subtitle_ar" VARCHAR(255);
ALTER TABLE "client_service" ADD COLUMN IF NOT EXISTS "experience_description_ar" TEXT;
