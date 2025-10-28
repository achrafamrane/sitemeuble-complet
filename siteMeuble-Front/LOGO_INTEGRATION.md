# Logo Integration - Frontend

This document explains how the logo is now dynamically fetched from the backend and displayed in your siteMeuble-Front application.

## 🎯 Overview

The logo is now fetched from the backend's `ClientService` API and displayed dynamically throughout the frontend. If no logo is configured in the backend, a fallback logo ("AM" badge) is shown.

## 🔧 Implementation

### Backend API

The logo information is retrieved from:
- **Endpoint**: `GET /api/client-service/active`
- **Response includes**:
  - `logoUrl`: URL of the company logo
  - `logoAltText`: Alternative text for accessibility
  - `companyName`: Company name

### Frontend Hook

We use the existing `useClientService` hook to fetch company information:

```typescript
import { useClientService } from "@/hooks/useClientService"

const { clientService, loading, error } = useClientService()
```

The hook provides:
- `clientService.logoUrl`: Logo URL from backend
- `clientService.logoAltText`: Alt text for the logo
- `clientService.companyName`: Company name
- `loading`: Loading state
- `error`: Error state

## 📍 Where the Logo is Displayed

### 1. Header Component
**File**: `components/layout/Header.tsx`

The header displays the logo in the top-left corner with:
- Dynamic logo from backend if available
- Fallback to "AM" badge if no logo is configured
- Company name next to the logo

```tsx
{clientService?.logoUrl ? (
  <div className="w-12 h-12 rounded-full overflow-hidden shadow-lg btn-hover-lift">
    <img 
      src={clientService.logoUrl} 
      alt={clientService.logoAltText || clientService.companyName}
      className="w-full h-full object-cover"
    />
  </div>
) : (
  <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-lg btn-hover-lift">
    <span className="text-white font-bold text-lg">AM</span>
  </div>
)}
```

### 2. Footer Component
**File**: `components/layout/Footer.tsx`

The footer displays the logo in the brand info section with:
- Dynamic logo from backend if available
- Fallback to "AM" badge if no logo is configured
- Company name and tagline

## 🚀 How to Configure the Logo in Backend

### Option 1: Via API (Dashboard)

Use the backend dashboard to:
1. Navigate to Client Service settings
2. Add/Update the logo URL
3. Set the logo alt text
4. Save changes

### Option 2: Via API Endpoint

```bash
# Update client service with logo
PUT /api/client-service/{id}
Content-Type: application/json

{
  "companyName": "Amrane Meuble",
  "logoUrl": "https://your-domain.com/logo.png",
  "logoAltText": "Amrane Meuble Logo",
  "address": "Your address",
  "phone": "Your phone",
  "email": "your@email.com",
  "workingDays": "Lundi-Vendredi",
  "workingHours": "08:00-17:00",
  "active": true
}
```

### Option 3: Via Database

Update the `client_service` table:
```sql
UPDATE client_service 
SET logo_url = 'https://your-domain.com/logo.png',
    logo_alt_text = 'Amrane Meuble Logo'
WHERE active = true;
```

## 🖼️ Logo Requirements

### Recommended Specifications
- **Format**: PNG, JPG, or SVG
- **Size**: 200x200 pixels minimum (square recommended)
- **Aspect Ratio**: 1:1 (square) for best display
- **File Size**: < 500 KB for optimal loading
- **Background**: Transparent PNG recommended

### Display Sizes
- **Header/Footer**: 48x48 pixels (w-12 h-12)
- **Rendering**: Circular crop with `rounded-full`

## 🎨 Styling Features

The logo implementation includes:
- **Circular crop**: `rounded-full` for consistent branding
- **Shadow effect**: `shadow-lg` for depth
- **Hover effect**: `btn-hover-lift` class for interactivity
- **Object fit**: `object-cover` to maintain aspect ratio
- **Responsive**: Works on all screen sizes

## 🔄 Fallback Behavior

If no logo is configured, the system displays:
1. **Visual**: Yellow gradient circle with "AM" text
2. **Styling**: Same size and position as the logo
3. **Branding**: Maintains consistent appearance

This ensures the site always looks professional, even without a custom logo.

## 📱 Responsive Design

The logo:
- Maintains 48x48px size across all devices
- Scales properly with the header/footer
- Works in both LTR and RTL layouts

## ♿ Accessibility

The implementation includes:
- `alt` attribute with descriptive text
- Fallback to company name if no alt text provided
- Proper semantic HTML structure

## 🧪 Testing

To test the logo integration:

1. **With Logo**:
   - Configure logo URL in backend
   - Refresh frontend
   - Logo should appear in header and footer

2. **Without Logo**:
   - Remove logo URL from backend
   - Refresh frontend
   - "AM" badge should appear as fallback

3. **Check Loading States**:
   - Logo loads asynchronously via the hook
   - No flash of unstyled content

## 🔍 Troubleshooting

### Logo not displaying?

1. **Check backend response**:
   ```bash
   curl http://localhost:8089/api/client-service/active
   ```
   Verify `logoUrl` is present in response

2. **Check CORS**:
   If logo is hosted on external domain, ensure CORS is configured

3. **Check image URL**:
   Verify the URL is publicly accessible

4. **Check browser console**:
   Look for any 404 or CORS errors

### Logo appears distorted?

- Ensure logo has 1:1 aspect ratio (square)
- Use `object-cover` class for proper scaling
- Consider providing a higher resolution image

## 🎁 Benefits

✅ **Dynamic**: Logo updates automatically from backend  
✅ **Centralized**: Single source of truth in backend  
✅ **Fallback**: Graceful degradation if no logo  
✅ **Accessible**: Proper alt text and semantic HTML  
✅ **Responsive**: Works on all screen sizes  
✅ **Performant**: Cached by browser after first load  

## 🔗 Related Components

- `useClientService` hook: Fetches company data
- `CompanyInfo` component: Also displays logo
- Backend `ClientService` entity: Stores logo data

Your logo is now fully integrated and dynamic! 🎉

