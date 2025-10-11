# Promotion Error Debug Guide

## Issue: "common.errorLoadingPromotions: Rejected"

### ✅ **Fixed Issues:**

1. **Missing Translation Key** ✅ FIXED
   - Added `errorLoadingPromotions` to French translations
   - Added `errorLoadingPromotions` to Arabic translations
   - Translation keys now properly defined

### 🔍 **Potential Issues to Check:**

#### **1. Backend API Endpoint**
- **Endpoint**: `GET /api/promotions/active`
- **Expected Response**: Array of promotion objects
- **Check**: Is the backend running on port 8080?

#### **2. API Response Format**
The frontend expects:
```json
[
  {
    "id": 1,
    "title": "Promotion Title",
    "description": "Description",
    "image": "image.jpg",
    "type": "PERCENTAGE",
    "discount": 20.00,
    "code": "PROMO20",
    "validFrom": "2024-01-01T00:00:00",
    "validUntil": "2024-12-31T23:59:59",
    "isActive": true,
    "minOrderAmount": 100.00,
    "scope": "ALL_PRODUCTS",
    "applicableCategories": [],
    "applicableProducts": []
  }
]
```

#### **3. Network Issues**
- Check if backend is accessible from frontend
- Verify CORS configuration
- Check if API URL is correct

#### **4. Data Structure Issues**
- Check if backend returns the expected format
- Verify all required fields are present
- Check for null/undefined values

### 🛠️ **Debugging Steps:**

#### **Step 1: Check Backend Status**
```bash
# Check if backend is running
curl http://localhost:8080/api/promotions/active
```

#### **Step 2: Check Frontend Console**
- Open browser developer tools
- Check Network tab for failed requests
- Check Console for error messages

#### **Step 3: Verify API Response**
- Check if response is an array
- Verify all required fields are present
- Check for any null/undefined values

#### **Step 4: Test API Endpoint**
```javascript
// Test in browser console
fetch('http://localhost:8080/api/promotions/active')
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error(error))
```

### 🔧 **Common Solutions:**

#### **1. Backend Not Running**
- Start the backend server
- Verify it's running on port 8080
- Check for any startup errors

#### **2. CORS Issues**
- Add CORS configuration to backend
- Allow frontend origin in CORS settings

#### **3. Data Format Issues**
- Ensure backend returns proper JSON
- Check for any serialization issues
- Verify all fields are properly mapped

#### **4. Network Issues**
- Check if localhost is accessible
- Verify firewall settings
- Check for any proxy issues

### 📋 **Checklist:**

- [ ] Backend is running on port 8080
- [ ] API endpoint `/api/promotions/active` is accessible
- [ ] Response format matches frontend expectations
- [ ] No CORS issues
- [ ] All required fields are present
- [ ] No null/undefined values in response
- [ ] Frontend can connect to backend
- [ ] Translation keys are properly defined

### 🚀 **Next Steps:**

1. **Start Backend**: Ensure backend is running
2. **Test API**: Verify endpoint returns data
3. **Check Console**: Look for specific error messages
4. **Verify Data**: Ensure response format is correct
5. **Test Frontend**: Try loading promotions page

The translation key issue has been fixed. The remaining issues are likely related to backend connectivity or data format.
