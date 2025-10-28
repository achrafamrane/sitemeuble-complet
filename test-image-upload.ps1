# PowerShell script to test Product Image Upload

Write-Host "Testing Product Image Upload Endpoint" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""

# Check if backend is running
Write-Host "1. Checking if backend is running..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8089/api/categories" -Method GET -ErrorAction Stop
    Write-Host "✅ Backend is running on http://localhost:8089" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend is not running on http://localhost:8089" -ForegroundColor Red
    Write-Host "Please start the backend first with: cd site-backend; .\mvnw spring-boot:run" -ForegroundColor Yellow
    pause
    exit 1
}
Write-Host ""

# Check if products folder exists
Write-Host "2. Checking upload directory..." -ForegroundColor Yellow
if (Test-Path "D:\uploads\products\") {
    Write-Host "✅ D:\uploads\products\ exists" -ForegroundColor Green
    $fileCount = (Get-ChildItem "D:\uploads\products\" -File).Count
    Write-Host "   Files in directory: $fileCount" -ForegroundColor Cyan
} else {
    Write-Host "❌ D:\uploads\products\ does not exist" -ForegroundColor Red
    Write-Host "Creating directory..." -ForegroundColor Yellow
    New-Item -Path "D:\uploads\products\" -ItemType Directory -Force | Out-Null
    Write-Host "✅ Directory created" -ForegroundColor Green
}
Write-Host ""

# Check product-images endpoint
Write-Host "3. Checking ProductImage endpoints..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8089/api/product-images" -Method GET -ErrorAction Stop
    Write-Host "✅ /api/product-images endpoint is accessible" -ForegroundColor Green
    $images = $response.Content | ConvertFrom-Json
    Write-Host "   Total product images in database: $($images.Count)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ /api/product-images endpoint failed" -ForegroundColor Red
}
Write-Host ""

# List products to get an ID
Write-Host "4. Getting products..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8089/api/products?size=5" -Method GET -ErrorAction Stop
    $products = $response.Content | ConvertFrom-Json
    Write-Host "✅ Products available:" -ForegroundColor Green
    foreach ($product in $products.content) {
        Write-Host "   - ID: $($product.id), Name: $($product.name)" -ForegroundColor Cyan
        if ($product.images -and $product.images.Count -gt 0) {
            Write-Host "     Images: $($product.images.Count)" -ForegroundColor Gray
        }
    }
} catch {
    Write-Host "❌ Failed to get products" -ForegroundColor Red
}
Write-Host ""

# Display endpoint information
Write-Host "5. Upload Endpoint:" -ForegroundColor Yellow
Write-Host "   POST http://localhost:8089/api/product-images/product/{productId}/upload" -ForegroundColor Cyan
Write-Host "   Parameters:" -ForegroundColor Gray
Write-Host "   - files: MultipartFile[] (form-data)" -ForegroundColor Gray
Write-Host "   - setFirstAsPrimary: boolean (default: true)" -ForegroundColor Gray
Write-Host ""

Write-Host "6. File Serving Endpoint:" -ForegroundColor Yellow
Write-Host "   GET http://localhost:8089/uploads/products/{filename}" -ForegroundColor Cyan
Write-Host ""

Write-Host "7. Dashboard URL:" -ForegroundColor Yellow
Write-Host "   http://localhost:3001/dashboard/products" -ForegroundColor Cyan
Write-Host ""

Write-Host "=======================================" -ForegroundColor Cyan
Write-Host "Test Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To test image upload:" -ForegroundColor Yellow
Write-Host "1. Ensure dashboard is running: cd dashboard-meuble; npm run dev" -ForegroundColor White
Write-Host "2. Go to http://localhost:3001/dashboard/products" -ForegroundColor White
Write-Host "3. Create a new product" -ForegroundColor White
Write-Host "4. Upload images in the Images tab" -ForegroundColor White
Write-Host "5. Check backend console for logs" -ForegroundColor White
Write-Host "6. Check D:\uploads\products\ for files" -ForegroundColor White
Write-Host ""

pause

