@echo off
echo Testing Product Image Upload Endpoint
echo =======================================
echo.

REM Check if backend is running
echo 1. Checking if backend is running...
curl -s http://localhost:8089/api/categories >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Backend is not running on http://localhost:8089
    echo Please start the backend first with: cd site-backend ^&^& mvnw spring-boot:run
    pause
    exit /b 1
)
echo ✅ Backend is running
echo.

REM Check if products folder exists
echo 2. Checking upload directory...
if exist "D:\uploads\products\" (
    echo ✅ D:\uploads\products\ exists
) else (
    echo ❌ D:\uploads\products\ does not exist
    echo Creating directory...
    mkdir "D:\uploads\products\"
    echo ✅ Directory created
)
echo.

REM Check product-images endpoint
echo 3. Checking ProductImage endpoints...
curl -s http://localhost:8089/api/product-images >nul 2>&1
if %errorlevel% eq 0 (
    echo ✅ /api/product-images endpoint is accessible
) else (
    echo ❌ /api/product-images endpoint failed
)
echo.

REM List products to get an ID
echo 4. Getting first product ID...
echo Products available:
curl -s "http://localhost:8089/api/products?size=5" | findstr /C:"\"id\"" | findstr /V "product_id category_id delivery"
echo.

echo 5. Upload endpoint path:
echo    POST http://localhost:8089/api/product-images/product/{productId}/upload
echo.
echo 6. File serving endpoint:
echo    GET http://localhost:8089/uploads/products/{filename}
echo.

echo =======================================
echo Test Complete!
echo.
echo To test image upload:
echo 1. Go to http://localhost:3001/dashboard/products
echo 2. Create a new product
echo 3. Upload images in the Images tab
echo 4. Check backend console for logs
echo 5. Check D:\uploads\products\ for files
echo.
pause

