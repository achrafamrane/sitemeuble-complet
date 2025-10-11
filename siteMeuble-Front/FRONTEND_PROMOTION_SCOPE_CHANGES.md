# Frontend Changes for Enhanced Promotion Scope System

## Overview
The frontend has been updated to support the new backend promotion scope system that allows promotions to target:
- **ALL_PRODUCTS**: All products in the store
- **SPECIFIC_CATEGORIES**: Products in specific categories
- **ALL_PACKS**: All product packs
- **SPECIFIC_PRODUCTS**: Specific products only

## Changes Made

### 1. **Updated Promotion Interface** (`store/slices/promotionsSlice.ts`)
- Added `scope` field to track promotion targeting
- Added `applicableCategories` and `applicableProducts` arrays
- Updated type values to match backend (PERCENTAGE, FIXED, SHIPPING)
- Replaced mock data with real API calls

### 2. **New API Endpoints**
- `fetchPromotionsByScope(scope)` - Get promotions by scope
- `fetchPromotionsForCategory(categoryId)` - Get category-specific promotions
- `fetchPromotionsForProduct(productId)` - Get product-specific promotions
- `fetchPromotionsForPacks()` - Get pack promotions

### 3. **Updated Components**

#### **Promotions Page** (`app/promotions/page.tsx`)
- Added scope badges to promotion cards
- Added detailed scope information display
- Shows applicable categories/products for specific scopes
- Updated type handling (PERCENTAGE, FIXED, SHIPPING)

#### **Promotions Section** (`components/home/PromotionsSection.tsx`)
- Added scope badges to home page promotions
- Updated type handling for different promotion types
- Enhanced visual display with scope information

### 4. **Translation Updates** (`lib/i18n.ts`)
- Added scope-related translation keys
- Added "appliesTo" and "more" keys
- Added scope-specific translations

## New Features

### **Scope Display**
- Purple badges showing promotion scope
- Detailed breakdown of applicable categories/products
- Visual indicators for different promotion types

### **Enhanced API Integration**
- Real-time data fetching from backend
- Error handling and loading states
- Scope-based promotion filtering

### **Improved User Experience**
- Clear indication of what each promotion applies to
- Better visual hierarchy with scope badges
- Responsive design for all screen sizes

## API Endpoints Used

```javascript
// Get all active promotions
GET /api/promotions/active

// Get promotions by scope
GET /api/promotions/scope/{scope}

// Get promotions for category
GET /api/promotions/category/{categoryId}

// Get promotions for product
GET /api/promotions/product/{productId}

// Get promotions for packs
GET /api/promotions/packs
```

## Usage Examples

### **Fetch Promotions by Scope**
```javascript
import { fetchPromotionsByScope } from '@/store/slices/promotionsSlice'

// Get all products promotions
dispatch(fetchPromotionsByScope('ALL_PRODUCTS'))

// Get pack promotions
dispatch(fetchPromotionsByScope('ALL_PACKS'))
```

### **Fetch Category-Specific Promotions**
```javascript
import { fetchPromotionsForCategory } from '@/store/slices/promotionsSlice'

// Get promotions for furniture category
dispatch(fetchPromotionsForCategory('1'))
```

### **Fetch Product-Specific Promotions**
```javascript
import { fetchPromotionsForProduct } from '@/store/slices/promotionsSlice'

// Get promotions for specific product
dispatch(fetchPromotionsForProduct('123'))
```

## Visual Enhancements

### **Scope Badges**
- **ALL_PRODUCTS**: Purple badge with "Tous les produits"
- **SPECIFIC_CATEGORIES**: Purple badge with "Catégories spécifiques"
- **ALL_PACKS**: Purple badge with "Tous les packs"
- **SPECIFIC_PRODUCTS**: Purple badge with "Produits spécifiques"

### **Type Badges**
- **PERCENTAGE**: Red badge with discount percentage
- **FIXED**: Blue badge with fixed amount
- **SHIPPING**: Green badge with "Livraison gratuite"

### **Scope Information Display**
- Shows applicable categories for SPECIFIC_CATEGORIES scope
- Shows applicable products for SPECIFIC_PRODUCTS scope
- Limits display to 3 items with "+X more" indicator

## Testing

The frontend integration can be tested by:

1. **Starting the backend** with the new promotion scope system
2. **Starting the frontend** and navigating to `/promotions`
3. **Verifying** that promotions display with scope information
4. **Testing** different scope types and their displays
5. **Checking** that API calls work correctly

## Benefits

1. **Better User Understanding**: Users can see exactly what each promotion applies to
2. **Improved Targeting**: More precise promotion display based on scope
3. **Enhanced UX**: Clear visual indicators and information hierarchy
4. **Real-time Data**: Live data from backend instead of mock data
5. **Scalable System**: Easy to add new scopes or modify existing ones

## Migration Notes

- All existing promotion displays will show scope information
- Mock data has been replaced with real API calls
- Translation keys have been added for new features
- Components are backward compatible with existing data structure
