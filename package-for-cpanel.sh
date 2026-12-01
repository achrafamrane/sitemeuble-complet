#!/bin/bash
set -e

echo "=========================================================="
echo "📦 Packaging Amrane Meuble for Octenium cPanel Deployment"
echo "=========================================================="

ROOT_DIR="$(pwd)"
DEPLOY_DIR="$ROOT_DIR/deploy_packages"
rm -rf "$DEPLOY_DIR"
mkdir -p "$DEPLOY_DIR/backend" "$DEPLOY_DIR/front" "$DEPLOY_DIR/dashboard"

# ----------------------------------------------------------------------
# 1. Package Node Backend
# ----------------------------------------------------------------------
echo ""
echo "⚙️ [1/3] Building Node Backend (NestJS + Prisma)..."
cd "$ROOT_DIR/node-backend"

npx prisma generate
npm run build

echo "📁 Copying Backend production files..."
cp -r dist "$DEPLOY_DIR/backend/"
cp -r prisma "$DEPLOY_DIR/backend/"
cp package.json "$DEPLOY_DIR/backend/"
cp app.js "$DEPLOY_DIR/backend/"
cp .env.production "$DEPLOY_DIR/backend/.env" 2>/dev/null || cp .env.production.example "$DEPLOY_DIR/backend/.env"
mkdir -p "$DEPLOY_DIR/backend/uploads"

# Create zip for backend
cd "$DEPLOY_DIR/backend"
zip -r "$DEPLOY_DIR/backend.zip" . > /dev/null
echo "✅ backend.zip created successfully!"

# ----------------------------------------------------------------------
# 2. Package Front Storefront (Next.js)
# ----------------------------------------------------------------------
echo ""
echo "⚙️ [2/3] Building Front Storefront (Next.js Standalone)..."
cd "$ROOT_DIR/siteMeuble-Front"

npm run build

echo "📁 Copying Front production files..."
if [ -d ".next/standalone" ]; then
  cp -r .next/standalone/* "$DEPLOY_DIR/front/" 2>/dev/null || true
  # In Next.js standalone, the workspace might create siteMeuble-Front inside standalone
  if [ -d "$DEPLOY_DIR/front/siteMeuble-Front" ]; then
    cp -r "$DEPLOY_DIR/front/siteMeuble-Front/"* "$DEPLOY_DIR/front/"
    rm -rf "$DEPLOY_DIR/front/siteMeuble-Front"
  fi
fi

mkdir -p "$DEPLOY_DIR/front/.next"
cp -r .next/static "$DEPLOY_DIR/front/.next/"
if [ -d "public" ]; then
  cp -r public "$DEPLOY_DIR/front/"
fi
cp .env.production "$DEPLOY_DIR/front/.env" 2>/dev/null || cp .env.production.example "$DEPLOY_DIR/front/.env"
echo "require('./server.js');" > "$DEPLOY_DIR/front/app.js"

# Create zip for front
cd "$DEPLOY_DIR/front"
zip -r "$DEPLOY_DIR/front.zip" . > /dev/null
echo "✅ front.zip created successfully!"

# ----------------------------------------------------------------------
# 3. Package Dashboard Admin (Next.js)
# ----------------------------------------------------------------------
echo ""
echo "⚙️ [3/3] Building Dashboard Admin (Next.js Standalone)..."
cd "$ROOT_DIR/dashboard-meuble"

npm run build

echo "📁 Copying Dashboard production files..."
if [ -d ".next/standalone" ]; then
  cp -r .next/standalone/* "$DEPLOY_DIR/dashboard/" 2>/dev/null || true
  if [ -d "$DEPLOY_DIR/dashboard/dashboard-meuble" ]; then
    cp -r "$DEPLOY_DIR/dashboard/dashboard-meuble/"* "$DEPLOY_DIR/dashboard/"
    rm -rf "$DEPLOY_DIR/dashboard/dashboard-meuble"
  fi
fi

mkdir -p "$DEPLOY_DIR/dashboard/.next"
cp -r .next/static "$DEPLOY_DIR/dashboard/.next/"
if [ -d "public" ]; then
  cp -r public "$DEPLOY_DIR/dashboard/"
fi
cp .env.production "$DEPLOY_DIR/dashboard/.env" 2>/dev/null || cp .env.production.example "$DEPLOY_DIR/dashboard/.env"
echo "require('./server.js');" > "$DEPLOY_DIR/dashboard/app.js"

# Create zip for dashboard
cd "$DEPLOY_DIR/dashboard"
zip -r "$DEPLOY_DIR/dashboard.zip" . > /dev/null
echo "✅ dashboard.zip created successfully!"

# ----------------------------------------------------------------------
# Copy SQL Schema
# ----------------------------------------------------------------------
cp "$ROOT_DIR/schema_postgresql.sql" "$DEPLOY_DIR/"

echo ""
echo "=========================================================="
echo "🎉 SUCCESS: All packages are ready in $DEPLOY_DIR"
echo "   - backend.zip   (Upload to backend folder on cPanel)"
echo "   - front.zip     (Upload to front folder on cPanel)"
echo "   - dashboard.zip (Upload to dashboard folder on cPanel)"
echo "   - schema_postgresql.sql (Import into phpPgAdmin)"
echo "=========================================================="
