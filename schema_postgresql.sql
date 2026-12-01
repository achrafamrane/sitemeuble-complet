-- CreateTable
CREATE TABLE "admin_users" (
    "id" BIGSERIAL NOT NULL,
    "is_active" BOOLEAN NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "email" VARCHAR(255) NOT NULL,
    "first_name" VARCHAR(100),
    "last_name" VARCHAR(100),
    "password" VARCHAR(120) NOT NULL,
    "updated_at" TIMESTAMP(6),
    "username" VARCHAR(50) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categories" (
    "id" BIGSERIAL NOT NULL,
    "is_active" BOOLEAN NOT NULL,
    "description" TEXT,
    "icon" VARCHAR(255),
    "image" VARCHAR(255),
    "name" VARCHAR(255) NOT NULL,
    "product_count" INTEGER,
    "slug" VARCHAR(100) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delivery_companies" (
    "id" BIGSERIAL NOT NULL,
    "is_active" BOOLEAN NOT NULL,
    "code" VARCHAR(20),
    "contact_email" VARCHAR(255),
    "contact_phone" VARCHAR(255),
    "delivery_cost" DOUBLE PRECISION,
    "delivery_time_days" INTEGER,
    "description" VARCHAR(200),
    "free_delivery_threshold" DOUBLE PRECISION,
    "name" VARCHAR(100) NOT NULL,
    "website" VARCHAR(255),

    CONSTRAINT "delivery_companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" BIGSERIAL NOT NULL,
    "is_active" BOOLEAN NOT NULL,
    "additional_options" VARCHAR(200),
    "condition_paiement" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "dimensions" VARCHAR(100),
    "discount_price" DECIMAL(10,2),
    "doors_drawers" VARCHAR(100),
    "is_featured" BOOLEAN,
    "features" TEXT,
    "ideal_use" VARCHAR(100),
    "image" VARCHAR(255) NOT NULL,
    "in_stock" BOOLEAN,
    "material" VARCHAR(100),
    "name" VARCHAR(200) NOT NULL,
    "original_price" DECIMAL(10,2),
    "price" DECIMAL(10,2) NOT NULL,
    "rating" DECIMAL(2,1),
    "review_count" INTEGER,
    "specifications" TEXT,
    "storage" VARCHAR(200),
    "style" VARCHAR(50),
    "wardrobe_type" VARCHAR(100),
    "category_id" BIGINT NOT NULL,
    "delivery_company_id" BIGINT,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_images" (
    "id" BIGSERIAL NOT NULL,
    "image_url" VARCHAR(255) NOT NULL,
    "is_primary" BOOLEAN,
    "sort_order" INTEGER,
    "product_id" BIGINT NOT NULL,

    CONSTRAINT "product_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_colors" (
    "id" BIGSERIAL NOT NULL,
    "hex" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "product_id" BIGINT NOT NULL,

    CONSTRAINT "product_colors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "packs" (
    "id" BIGSERIAL NOT NULL,
    "description" TEXT NOT NULL,
    "features" TEXT,
    "image" VARCHAR(255) NOT NULL,
    "is_available" BOOLEAN,
    "name" VARCHAR(200) NOT NULL,
    "original_price" DECIMAL(10,2) NOT NULL,
    "pack_price" DECIMAL(10,2) NOT NULL,
    "savings" DECIMAL(10,2),
    "valid_until" TIMESTAMP(6),
    "delivery_company_id" BIGINT,

    CONSTRAINT "packs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pack_products" (
    "id" BIGSERIAL NOT NULL,
    "quantity" INTEGER,
    "pack_id" BIGINT NOT NULL,
    "product_id" BIGINT NOT NULL,

    CONSTRAINT "pack_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" BIGSERIAL NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "delivery_adresse" VARCHAR(500) NOT NULL,
    "delivery_commune" VARCHAR(100) NOT NULL,
    "delivery_days" INTEGER NOT NULL,
    "delivery_email" VARCHAR(255) NOT NULL,
    "delivery_nom" VARCHAR(100) NOT NULL,
    "delivery_prenom" VARCHAR(100) NOT NULL,
    "delivery_telephone" VARCHAR(255) NOT NULL,
    "delivery_wilaya" VARCHAR(100) NOT NULL,
    "order_number" VARCHAR(255) NOT NULL,
    "shipping_cost" DECIMAL(10,2),
    "status" VARCHAR(255) NOT NULL,
    "total" DECIMAL(10,2) NOT NULL,
    "updated_at" TIMESTAMP(6),
    "delivery_company_id" BIGINT,
    "meta_pixel_id" VARCHAR(50),
    "capi_sent_at" TIMESTAMP(6),

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" BIGSERIAL NOT NULL,
    "quantity" INTEGER NOT NULL,
    "selected_color" VARCHAR(255),
    "total_price" DECIMAL(10,2) NOT NULL,
    "unit_price" DECIMAL(10,2) NOT NULL,
    "order_id" BIGINT NOT NULL,
    "pack_id" BIGINT,
    "product_id" BIGINT,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wilayas" (
    "id" BIGSERIAL NOT NULL,
    "code" VARCHAR(2) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "region" VARCHAR(255) NOT NULL,

    CONSTRAINT "wilayas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wilaya_communes" (
    "wilaya_id" BIGINT NOT NULL,
    "commune_name" VARCHAR(255) NOT NULL,

    CONSTRAINT "wilaya_communes_pkey" PRIMARY KEY ("wilaya_id","commune_name")
);

-- CreateTable
CREATE TABLE "delivery_prices" (
    "id" BIGSERIAL NOT NULL,
    "is_active" BOOLEAN NOT NULL,
    "estimation_max_days" INTEGER,
    "estimation_min_days" INTEGER,
    "price" DECIMAL(10,2) NOT NULL,
    "region" VARCHAR(255),
    "pack_id" BIGINT,
    "product_id" BIGINT,
    "wilaya_id" BIGINT,

    CONSTRAINT "delivery_prices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promotions" (
    "id" BIGSERIAL NOT NULL,
    "code" VARCHAR(20),
    "description" TEXT NOT NULL,
    "discount" DECIMAL(5,2) NOT NULL,
    "image" VARCHAR(255),
    "is_active" BOOLEAN,
    "min_order_amount" DECIMAL(10,2),
    "promotion_scope" VARCHAR(255),
    "title" VARCHAR(200) NOT NULL,
    "type" VARCHAR(255) NOT NULL,
    "valid_from" TIMESTAMP(6) NOT NULL,
    "valid_until" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "promotions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promotion_categories" (
    "promotion_id" BIGINT NOT NULL,
    "category_id" BIGINT NOT NULL,

    CONSTRAINT "promotion_categories_pkey" PRIMARY KEY ("promotion_id","category_id")
);

-- CreateTable
CREATE TABLE "promotion_products" (
    "promotion_id" BIGINT NOT NULL,
    "product_id" BIGINT NOT NULL,

    CONSTRAINT "promotion_products_pkey" PRIMARY KEY ("promotion_id","product_id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" BIGSERIAL NOT NULL,
    "is_approved" BOOLEAN NOT NULL,
    "comment" TEXT NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "customer_email" VARCHAR(255) NOT NULL,
    "customer_name" VARCHAR(100) NOT NULL,
    "rating" INTEGER NOT NULL,
    "updated_at" TIMESTAMP(6),
    "is_verified" BOOLEAN NOT NULL,
    "product_id" BIGINT NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contacts" (
    "id" BIGSERIAL NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "email" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "phone" VARCHAR(20),
    "status" VARCHAR(255) NOT NULL,
    "subject" VARCHAR(200),
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "client_service" (
    "id" BIGSERIAL NOT NULL,
    "is_active" BOOLEAN NOT NULL,
    "address" TEXT NOT NULL,
    "company_name" VARCHAR(200) NOT NULL,
    "company_name_ar" VARCHAR(200),
    "subtitle" VARCHAR(255),
    "subtitle_ar" VARCHAR(255),
    "show_add_to_cart" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "email" VARCHAR(255) NOT NULL,
    "experience_description" TEXT,
    "experience_description_ar" TEXT,
    "experience_years" INTEGER,
    "facebook_url" VARCHAR(255),
    "instagram_url" VARCHAR(255),
    "linkedin_url" VARCHAR(255),
    "logo_alt_text" VARCHAR(255),
    "logo_url" VARCHAR(255),
    "phone" VARCHAR(255) NOT NULL,
    "tiktok_url" VARCHAR(255),
    "twitter_url" VARCHAR(255),
    "updated_at" TIMESTAMP(6),
    "website_url" VARCHAR(255),
    "working_days" VARCHAR(255) NOT NULL,
    "working_hours" VARCHAR(255) NOT NULL,
    "youtube_url" VARCHAR(255),

    CONSTRAINT "client_service_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hero_images" (
    "id" BIGSERIAL NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "image_url" VARCHAR(255) NOT NULL,
    "is_primary" BOOLEAN,
    "sort_order" INTEGER,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "hero_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" BIGSERIAL NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "delivery_commune" VARCHAR(100),
    "delivery_days" INTEGER,
    "delivery_email" VARCHAR(255),
    "delivery_nom" VARCHAR(100),
    "delivery_prenom" VARCHAR(100),
    "delivery_telephone" VARCHAR(50),
    "delivery_wilaya" VARCHAR(100),
    "message" TEXT NOT NULL,
    "order_id" BIGINT,
    "order_number" VARCHAR(50),
    "read" BOOLEAN NOT NULL,
    "shipping_cost" DECIMAL(10,2),
    "status" VARCHAR(50),
    "title" VARCHAR(200) NOT NULL,
    "total" DECIMAL(10,2),
    "type" VARCHAR(50) NOT NULL,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meta_pixels" (
    "id" BIGSERIAL NOT NULL,
    "pixel_id" VARCHAR(50) NOT NULL,
    "access_token" TEXT NOT NULL,
    "label" VARCHAR(100) NOT NULL,
    "test_event_code" VARCHAR(50),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "meta_pixels_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ukcp8822350s9vtyww7xdbgeuvu" ON "admin_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "uk3fgxk4ewgaxgtgvqwb1jjudj6" ON "admin_users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "ukoul14ho7bctbefv8jywp5v3i2" ON "categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "ukkw4t15j77l4l8sitjv2onrc05" ON "delivery_companies"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ukeg3qex2duscsslj63xc95ikfk" ON "delivery_companies"("name");

-- CreateIndex
CREATE UNIQUE INDEX "uki605b0gl44kfmgh2vt8pfxx9u" ON "pack_products"("pack_id", "product_id");

-- CreateIndex
CREATE UNIQUE INDEX "uknthkiu7pgmnqnu86i2jyoe2v7" ON "orders"("order_number");

-- CreateIndex
CREATE UNIQUE INDEX "ukov3mmhtv42s08kom79uq0fsxo" ON "wilayas"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ukjdho73ymbyu46p2hh562dk4kk" ON "promotions"("code");

-- CreateIndex
CREATE UNIQUE INDEX "meta_pixels_pixel_id_key" ON "meta_pixels"("pixel_id");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "fkog2rp4qthbtt2lfyhfo32lsw9" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "fkryw94fow8cjdhy4y7srw8mhr7" FOREIGN KEY ("delivery_company_id") REFERENCES "delivery_companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "product_images" ADD CONSTRAINT "fkqnq71xsohugpqwf3c9gxmsuy" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "product_colors" ADD CONSTRAINT "fkqhu7cqni31911lmvx4fqmiw65" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "packs" ADD CONSTRAINT "fkt156hvbla5ey80swoxdq3rjvw" FOREIGN KEY ("delivery_company_id") REFERENCES "delivery_companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "pack_products" ADD CONSTRAINT "fk1c9udxtvdlrmpwjyt5tabcg6" FOREIGN KEY ("pack_id") REFERENCES "packs"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "pack_products" ADD CONSTRAINT "fk5g5fbgbp6bjsc9shu80dc8wv2" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "fkfb7lbeigc1bbnw6kw9qb9boqv" FOREIGN KEY ("delivery_company_id") REFERENCES "delivery_companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "fk8vsohj9q470w3x9o8cmaf8sh8" FOREIGN KEY ("pack_id") REFERENCES "packs"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "fkbioxgbv59vetrxe0ejfubep1w" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "fkocimc7dtr037rh4ls4l95nlfi" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "wilaya_communes" ADD CONSTRAINT "fkq04uwhbeli00vbtug4nlbue3a" FOREIGN KEY ("wilaya_id") REFERENCES "wilayas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "delivery_prices" ADD CONSTRAINT "fk3l72usa3vk3aiysa7ntxxfmgx" FOREIGN KEY ("wilaya_id") REFERENCES "wilayas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "delivery_prices" ADD CONSTRAINT "fkbm3vix7cv23w1rc4prvp05v3c" FOREIGN KEY ("pack_id") REFERENCES "packs"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "delivery_prices" ADD CONSTRAINT "fkf18e5fgv0706ew5gaoqkbhubb" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "promotion_categories" ADD CONSTRAINT "fkaqy93wdhopfuklq4l5o534xtv" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "promotion_categories" ADD CONSTRAINT "fkoynbpufptkiqhk4n10x25fp3o" FOREIGN KEY ("promotion_id") REFERENCES "promotions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "promotion_products" ADD CONSTRAINT "fk9rm5m4rnoamh56kxetmoe1kk9" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "promotion_products" ADD CONSTRAINT "fkkn7hllhf1o8jjrolro4rqmxt7" FOREIGN KEY ("promotion_id") REFERENCES "promotions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "fkpl51cejpw4gy5swfar8br9ngi" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

