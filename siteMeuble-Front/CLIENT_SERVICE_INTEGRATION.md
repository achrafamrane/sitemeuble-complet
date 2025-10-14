# Client Service Integration

This document explains how the frontend integrates with the backend ClientService API to display dynamic company information and social networks in the footer.

## Overview

The integration allows the footer to display:
- Dynamic company name
- Dynamic address, phone, email
- Dynamic working hours
- Dynamic social media links (Facebook, Instagram, Twitter, LinkedIn, YouTube, Website)

## Files Created/Modified

### 1. `hooks/useClientService.ts`
Custom React hook that fetches client service data from the backend API.

**Features:**
- Fetches active client service data
- Handles loading states
- Error handling with fallbacks
- Automatic refetch capability

**Usage:**
```typescript
const { clientService, loading, error, refetch } = useClientService()
```

### 2. `components/layout/Footer.tsx`
Updated footer component to use dynamic data from the backend.

**Features:**
- Dynamic social media icons based on available URLs
- Loading states with skeleton animations
- Fallback to default values if API fails
- Dynamic contact information
- Dynamic company name

### 3. `components/test/ClientServiceTest.tsx`
Test component to verify the integration works correctly.

## API Integration

The frontend connects to the backend API endpoint:
```
GET /api/client-service/active
```

**Response Format:**
```json
{
  "id": 1,
  "companyName": "Meuble Amrane",
  "address": "123 Rue de la Paix, Alger, Algérie",
  "phone": "+213 21 123 456",
  "email": "contact@meubleamrane.com",
  "workingDays": "Lundi-Vendredi",
  "workingHours": "08:00-17:00",
  "facebookUrl": "https://facebook.com/meubleamrane",
  "instagramUrl": "https://instagram.com/meubleamrane",
  "linkedinUrl": "https://linkedin.com/company/meubleamrane",
  "websiteUrl": "https://meubleamrane.com",
  "active": true,
  "createdAt": "2024-01-15T10:30:00",
  "updatedAt": "2024-01-15T10:30:00"
}
```

## Features

### 1. Dynamic Social Media Icons
- Only shows social media icons for URLs that exist in the backend
- Supports: Facebook, Instagram, Twitter, LinkedIn, YouTube, Website
- Opens links in new tabs with proper security attributes

### 2. Loading States
- Skeleton animations while data loads
- Smooth transitions when data arrives
- Graceful fallbacks if API fails

### 3. Error Handling
- Falls back to default values if API is unavailable
- Shows loading states during fetch
- Maintains functionality even if backend is down

### 4. Responsive Design
- Works on all screen sizes
- RTL support for Arabic language
- Proper spacing and alignment

## Testing

To test the integration:

1. **Add the test component to any page:**
```tsx
import ClientServiceTest from "@/components/test/ClientServiceTest"

// In your component
<ClientServiceTest />
```

2. **Check the browser console for any API errors**

3. **Verify the footer shows dynamic data when backend is running**

## Configuration

Make sure your backend is running and the API endpoint is accessible:
- Backend URL: `http://localhost:8089/api`
- Endpoint: `/client-service/active`

The integration will automatically fetch data when the footer component mounts.

## Fallback Behavior

If the backend is unavailable or returns an error:
- Social media icons fall back to default Facebook, Instagram, Twitter
- Contact information uses hardcoded values
- Company name uses the config file value
- No errors are shown to users (graceful degradation)

## Future Enhancements

Potential improvements:
1. Cache client service data to reduce API calls
2. Add retry mechanism for failed requests
3. Add admin interface to update client service data
4. Add more social media platforms support
5. Add company logo display in footer
