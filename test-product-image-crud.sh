#!/bin/bash

# Test script for Product Image CRUD operations
# Prerequisites: Backend must be running on localhost:8089
#              : A product with ID=1 must exist
#              : Test image files (test-image1.jpg, test-image2.jpg) should be in current directory

echo "========================================"
echo "Product Image CRUD Test Script"
echo "========================================"
echo ""

API_BASE="http://localhost:8089/api/product-images"
PRODUCT_ID=1

echo "========================================"
echo "1. CREATE - Upload multiple images"
echo "========================================"
curl -X POST "$API_BASE/product/$PRODUCT_ID/upload" \
  -F "files=@test-image1.jpg" \
  -F "files=@test-image2.jpg"
echo ""
echo ""

echo "========================================"
echo "2. READ - Get all images for product"
echo "========================================"
curl "$API_BASE/product/$PRODUCT_ID/ordered"
echo ""
echo ""

echo "========================================"
echo "3. READ - Get primary image"
echo "========================================"
curl "$API_BASE/product/$PRODUCT_ID/primary"
echo ""
echo ""

echo "========================================"
echo "4. READ - Get image count"
echo "========================================"
curl "$API_BASE/product/$PRODUCT_ID/count"
echo ""
echo ""

echo "========================================"
echo "5. UPDATE - Replace primary image (NEW!)"
echo "========================================"
curl -X PUT "$API_BASE/product/$PRODUCT_ID/replace-primary" \
  -F "file=@test-image1.jpg"
echo ""
echo ""

echo "========================================"
echo "6. UPDATE - Update specific image file (NEW!)"
echo "NOTE: Replace IMAGE_ID with actual ID from step 2"
echo "========================================"
read -p "Enter Image ID to update: " IMAGE_ID
curl -X PUT "$API_BASE/$IMAGE_ID/update-file" \
  -F "file=@test-image2.jpg"
echo ""
echo ""

echo "========================================"
echo "7. UPDATE - Set as primary"
echo "========================================"
read -p "Enter Image ID to set as primary: " IMAGE_ID
curl -X PUT "$API_BASE/$IMAGE_ID/set-primary"
echo ""
echo ""

echo "========================================"
echo "8. UPDATE - Update metadata"
echo "========================================"
curl -X PUT "$API_BASE/$IMAGE_ID" \
  -H "Content-Type: application/json" \
  -d '{"sortOrder": 10}'
echo ""
echo ""

echo "========================================"
echo "9. DELETE - Delete specific image"
echo "========================================"
read -p "Enter Image ID to delete: " IMAGE_ID
curl -X DELETE "$API_BASE/$IMAGE_ID"
echo ""
echo ""

echo "========================================"
echo "10. Final state - Get all images"
echo "========================================"
curl "$API_BASE/product/$PRODUCT_ID/ordered"
echo ""
echo ""

echo "========================================"
echo "Test Complete!"
echo "========================================"

