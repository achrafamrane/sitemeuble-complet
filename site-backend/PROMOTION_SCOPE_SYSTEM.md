# Enhanced Promotion System with Scope-Based Targeting

## Overview

The enhanced promotion system now supports different scopes for applying promotions to products, categories, or packs. This allows for more flexible and targeted promotional campaigns.

## Promotion Scopes

### 1. ALL_PRODUCTS
- **Description**: Applies to all products in the store
- **Use Case**: Store-wide sales, general discounts
- **Example**: "20% off all products"
- **API Endpoint**: `GET /api/promotions/all-products`

### 2. SPECIFIC_CATEGORIES
- **Description**: Applies to products in specific categories
- **Use Case**: Category-specific sales, seasonal promotions
- **Example**: "15% off all furniture items"
- **API Endpoint**: `GET /api/promotions/category/{categoryId}`
- **Required**: `categoryIds` in request body

### 3. ALL_PACKS
- **Description**: Applies to all product packs
- **Use Case**: Pack-specific promotions, bundle deals
- **Example**: "10% off all furniture packs"
- **API Endpoint**: `GET /api/promotions/packs`

### 4. SPECIFIC_PRODUCTS
- **Description**: Applies to specific products only
- **Use Case**: Product-specific promotions, clearance sales
- **Example**: "25% off selected premium items"
- **API Endpoint**: `GET /api/promotions/product/{productId}`
- **Required**: `productIds` in request body

## API Endpoints

### Create Promotion with Scope
```http
POST /api/promotions/create-with-scope
Content-Type: application/json

{
    "title": "Summer Sale - All Products",
    "description": "Get 20% off on all products this summer",
    "image": "summer-sale.jpg",
    "type": "PERCENTAGE",
    "discount": 20.00,
    "code": "SUMMER20",
    "validFrom": "2024-06-01T00:00:00",
    "validUntil": "2024-08-31T23:59:59",
    "minOrderAmount": 100.00,
    "scope": "ALL_PRODUCTS"
}
```

### Get Promotions by Scope
```http
GET /api/promotions/scope/{scope}
```

### Get Promotions for Category
```http
GET /api/promotions/category/{categoryId}
```

### Get Promotions for Product
```http
GET /api/promotions/product/{productId}
```

### Get Promotions for Packs
```http
GET /api/promotions/packs
```

### Get All Products Promotions
```http
GET /api/promotions/all-products
```

## Database Schema Changes

### New Fields in Promotion Entity
- `promotion_scope` (ENUM): Defines the scope of the promotion
- `applicable_categories` (Many-to-Many): Categories for SPECIFIC_CATEGORIES scope
- `applicable_products` (Many-to-Many): Products for SPECIFIC_PRODUCTS scope

### New Tables
- `promotion_categories`: Links promotions to categories
- `promotion_products`: Links promotions to specific products

## Usage Examples

### 1. Create All Products Promotion
```json
{
    "title": "Store-wide Sale",
    "description": "20% off everything",
    "type": "PERCENTAGE",
    "discount": 20.00,
    "scope": "ALL_PRODUCTS"
}
```

### 2. Create Category-Specific Promotion
```json
{
    "title": "Furniture Sale",
    "description": "15% off all furniture",
    "type": "PERCENTAGE",
    "discount": 15.00,
    "scope": "SPECIFIC_CATEGORIES",
    "categoryIds": [1, 2, 3]
}
```

### 3. Create Pack Promotion
```json
{
    "title": "Pack Discount",
    "description": "10% off all packs",
    "type": "PERCENTAGE",
    "discount": 10.00,
    "scope": "ALL_PACKS"
}
```

### 4. Create Product-Specific Promotion
```json
{
    "title": "Premium Items Sale",
    "description": "25% off selected items",
    "type": "PERCENTAGE",
    "discount": 25.00,
    "scope": "SPECIFIC_PRODUCTS",
    "productIds": [10, 20, 30]
}
```

## Frontend Integration

### Get Applicable Promotions for Product
```javascript
// Get all applicable promotions for a specific product
const getProductPromotions = async (productId) => {
    const response = await fetch(`/api/promotions/product/${productId}`);
    return response.json();
};
```

### Get Promotions for Category
```javascript
// Get promotions for a specific category
const getCategoryPromotions = async (categoryId) => {
    const response = await fetch(`/api/promotions/category/${categoryId}`);
    return response.json();
};
```

### Get Pack Promotions
```javascript
// Get all pack promotions
const getPackPromotions = async () => {
    const response = await fetch('/api/promotions/packs');
    return response.json();
};
```

## Benefits

1. **Flexible Targeting**: Apply promotions to specific products, categories, or all items
2. **Better Campaign Management**: Organize promotions by scope and target audience
3. **Improved Performance**: Efficient queries for finding applicable promotions
4. **Scalable System**: Easy to add new scopes or modify existing ones
5. **Frontend Integration**: Simple API endpoints for frontend consumption

## Migration Notes

- Existing promotions will need to have their scope set (defaults to ALL_PRODUCTS)
- Database migration required to add new fields and tables
- Update frontend code to use new scope-based endpoints
- Test all promotion scenarios after migration

## Testing

Use the provided JUnit test class `PromotionScopeTest.java` to verify the implementation:

```bash
cd site-backend
mvn test -Dtest=PromotionScopeTest
```

This will test all the different promotion scopes and their usage patterns.
