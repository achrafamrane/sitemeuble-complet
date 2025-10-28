# Logo Integration - Quick Start Guide

## ✅ What Was Done

The logo is now dynamically fetched from your backend and displayed in:
- **Header** (top navigation)
- **Footer** (bottom of every page)

## 🚀 Quick Test

Visit the test page to verify the integration:
```
http://localhost:3000/test-logo
```

This page will show you:
- Whether the logo is loading correctly
- Preview of your logo (or fallback "AM" badge)
- Company information from backend
- Technical details for debugging

## 📝 How to Configure Your Logo

### Option 1: Quick Database Update

If you have direct database access:

```sql
UPDATE client_service 
SET 
  logo_url = 'https://your-domain.com/path-to-logo.png',
  logo_alt_text = 'Your Company Name Logo'
WHERE active = true;
```

### Option 2: Via Backend API

Using curl or Postman:

```bash
# First, get your client service ID
curl http://localhost:8089/api/client-service/active

# Then update with your logo
curl -X PUT http://localhost:8089/api/client-service/YOUR_ID \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Amrane Meuble",
    "logoUrl": "https://your-domain.com/logo.png",
    "logoAltText": "Amrane Meuble Logo",
    "address": "Your address",
    "phone": "Your phone",
    "email": "your@email.com",
    "workingDays": "Lundi-Vendredi",
    "workingHours": "08:00-17:00",
    "active": true
  }'
```

### Option 3: Use Existing Logo in Public Folder

If you have a logo in the public folder:

1. Place your logo in: `siteMeuble-Front/public/amrane-meuble-logo.jpg`
2. Update backend with URL: `http://localhost:3000/amrane-meuble-logo.jpg`

```sql
UPDATE client_service 
SET logo_url = 'http://localhost:3000/amrane-meuble-logo.jpg'
WHERE active = true;
```

## 🖼️ Logo Specifications

For best results, use:
- **Format**: PNG with transparent background (or JPG)
- **Size**: 200x200 pixels or larger
- **Shape**: Square (1:1 aspect ratio)
- **File size**: Under 500 KB

The logo will be displayed as a circle (48x48 pixels) in the header/footer.

## 🔄 How It Works

1. Frontend uses `useClientService()` hook
2. Hook calls backend: `GET /api/client-service/active`
3. Backend returns company data including `logoUrl`
4. Header/Footer display the logo
5. If no logo, shows fallback "AM" badge

## ✅ Files Modified

- ✅ `components/layout/Header.tsx` - Now uses backend logo
- ✅ `components/layout/Footer.tsx` - Now uses backend logo
- ✅ Created test page: `/test-logo`
- ✅ Created documentation: `LOGO_INTEGRATION.md`

## 🐛 Troubleshooting

### Logo not showing?

1. **Check backend is running**:
   ```bash
   curl http://localhost:8089/api/client-service/active
   ```
   Should return JSON with company data.

2. **Check logo URL is accessible**:
   - Open the logo URL in your browser
   - If it's a local file, make sure it's publicly accessible

3. **Check test page**:
   Visit `http://localhost:3000/test-logo` to see detailed status

### Backend not responding?

Make sure:
- Backend is running on port 8089
- CORS is configured to allow `http://localhost:3000`
- Database has an active client service record

### Logo appears broken?

- Verify the URL is correct and publicly accessible
- Check browser console for errors
- Try a different image format

## 📚 More Information

See `LOGO_INTEGRATION.md` for complete documentation.

## 🎉 You're Done!

Your logo integration is complete! The logo will now:
- Load automatically from backend
- Show on every page (header & footer)
- Fallback gracefully if not configured
- Update automatically when you change it in the backend

Visit your site and check the header/footer to see your logo in action! 🚀

