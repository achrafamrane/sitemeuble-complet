# Client Service CRUD - Dashboard Documentation

## 🎯 Overview

Complete CRUD interface for managing client service information in the dashboard. This module allows administrators to manage company information, contact details, social media links, logo, and experience data that will be displayed on the frontend.

## 📁 Files Created

### 1. API Service
**File**: `lib/api/client-service.ts`

API service layer for client service operations:
- `getAllClientServices()` - Fetch all client services
- `getActiveClientService()` - Fetch active client service
- `getClientServiceById(id)` - Fetch by ID
- `createClientService(data)` - Create new service
- `updateClientService(id, data)` - Update existing service
- `deleteClientService(id)` - Delete service
- `activateClientService(id)` - Activate service
- `deactivateClientService(id)` - Deactivate service
- `searchClientServices(query)` - Search services

### 2. Redux Slice
**File**: `lib/features/client-service/clientServiceSlice.ts`

State management for client services:
- Async thunks for all CRUD operations
- State management (items, loading, error)
- Active service tracking
- Error handling

### 3. Dashboard Page
**File**: `app/dashboard/client-service/page.tsx`

Complete CRUD interface with:
- List view with search
- Create/Edit dialog with comprehensive form
- Delete confirmation
- Activate/Deactivate functionality
- Statistics cards
- Logo preview

### 4. Loading State
**File**: `app/dashboard/client-service/loading.tsx`

Loading skeleton for better UX during data fetching.

### 5. Store Update
**File**: `lib/store.ts`

Added `clientService` reducer to the global store.

### 6. Navigation Update
**File**: `components/dashboard-layout.tsx`

Added "Service Client" link in the dashboard navigation.

## 🚀 Features

### Data Management
- **Create** new client service entries
- **Read** all services or filter by search
- **Update** existing service information
- **Delete** services with confirmation
- **Activate/Deactivate** services

### Form Fields

#### Company Information
- Company Name * (required)
- Address * (required)
- Experience Years (optional)
- Experience Description (optional)

#### Contact Information
- Phone * (required)
- Email * (required)
- Working Days * (required, e.g., "Lundi-Vendredi")
- Working Hours * (required, e.g., "08:00-17:00")

#### Logo
- Logo URL (optional)
- Logo Alt Text (optional)
- Logo preview in form

#### Social Media
- Website URL
- Facebook URL
- Instagram URL
- Twitter URL
- LinkedIn URL
- YouTube URL

#### Status
- Active/Inactive toggle

### UI Features
- **Search**: Search by company name, email, or phone
- **Statistics**: Total services, active services, inactive services
- **Table View**: Complete list with logo preview
- **Responsive**: Works on mobile and desktop
- **Loading States**: Skeleton screens and loading indicators
- **Error Handling**: Toast notifications for errors
- **Success Messages**: Confirmation toasts for successful operations

## 📊 Data Structure

```typescript
interface ClientService {
  id: number
  companyName: string
  address: string
  phone: string
  email: string
  workingDays: string
  workingHours: string
  logoUrl?: string
  logoAltText?: string
  experienceYears?: number
  experienceDescription?: string
  facebookUrl?: string
  instagramUrl?: string
  twitterUrl?: string
  linkedinUrl?: string
  youtubeUrl?: string
  websiteUrl?: string
  active: boolean
  createdAt?: string
  updatedAt?: string
}
```

## 🔌 Backend Integration

### Endpoints Used
All endpoints are from the backend `ClientServiceController`:

```
GET    /api/client-service           - Get all services
GET    /api/client-service/active    - Get active service
GET    /api/client-service/{id}      - Get by ID
POST   /api/client-service           - Create new service
PUT    /api/client-service/{id}      - Update service
DELETE /api/client-service/{id}      - Delete service
PUT    /api/client-service/{id}/activate    - Activate
PUT    /api/client-service/{id}/deactivate  - Deactivate
GET    /api/client-service/search    - Search services
```

### Backend Configuration
Ensure your backend is running on:
```
http://localhost:8089
```

Or set the environment variable:
```bash
NEXT_PUBLIC_API_URL=http://your-backend-url
```

## 🎨 UI Components Used

- **shadcn/ui components**:
  - Button
  - Input
  - Label
  - Textarea
  - Table
  - Dialog
  - Alert Dialog
  - Badge
  - Card
  - Switch
  - Separator

- **Icons from lucide-react**:
  - Building2, MapPin, Phone, Mail
  - Clock, Calendar, ImageIcon, Globe
  - Facebook, Instagram, Twitter, LinkedIn, YouTube
  - Award, Power, PowerOff, Plus, Pencil, Trash2
  - Search

## 📖 Usage Guide

### Accessing the Page
Navigate to: **Dashboard > Service Client**
Or directly: `http://localhost:3000/dashboard/client-service`

### Creating a Service
1. Click "Nouveau Service" button
2. Fill required fields (marked with *)
3. Optionally add logo URL, social media links, experience
4. Toggle "Active" status
5. Click "Créer"

### Editing a Service
1. Click the pencil icon on any service row
2. Modify the fields
3. Click "Mettre à jour"

### Deleting a Service
1. Click the trash icon on any service row
2. Confirm deletion in the dialog
3. Service is permanently deleted

### Activating/Deactivating
1. Click the power icon on any service row
2. Service status toggles immediately
3. Only active services appear on the frontend

### Searching
Use the search bar to filter services by:
- Company name
- Email
- Phone number

## 🔄 State Management Flow

```
User Action (Create/Update/Delete)
    ↓
Dispatch Redux Thunk
    ↓
API Call to Backend
    ↓
Backend Response
    ↓
Update Redux Store
    ↓
UI Re-renders
    ↓
Toast Notification
```

## 🎯 Frontend Integration

The active client service is automatically used in the frontend:
- **Header**: Company logo and name
- **Footer**: Company logo, name, and copyright
- **Test Page**: `/test-logo` to verify integration

See `siteMeuble-Front/LOGO_INTEGRATION.md` for frontend details.

## ✅ Validation

### Required Fields
- Company Name
- Address
- Phone
- Email
- Working Days
- Working Hours

### Optional Fields
- Logo URL
- Logo Alt Text
- Experience Years
- Experience Description
- All social media URLs

### Data Validation
- Email format validation (HTML5)
- Phone format (tel input)
- URL format for links (HTML5)
- Number validation for experience years

## 🔒 Best Practices

1. **Only one active service** recommended at a time
2. **Fill logo URL** for better branding on frontend
3. **Add experience years** for credibility
4. **Fill social media links** for better customer engagement
5. **Use descriptive alt text** for logo accessibility
6. **Keep contact info updated**
7. **Use correct time format** (e.g., "08:00-17:00")
8. **Use correct day format** (e.g., "Lundi-Vendredi")

## 🐛 Troubleshooting

### Service not appearing on frontend?
- Ensure the service is marked as "Active"
- Check backend is running
- Verify CORS is configured
- Check API_CONFIG endpoint in dashboard

### Logo not displaying?
- Verify logo URL is publicly accessible
- Check URL is valid image format (png, jpg, svg)
- Test URL in browser directly
- Check CORS if logo is on external domain

### Can't save service?
- Check all required fields are filled
- Verify backend is running
- Check browser console for errors
- Verify network connectivity

### Getting CORS errors?
- Ensure backend CORS is configured for frontend URL
- Check `application.yml` CORS settings
- Add dashboard URL to allowed origins

## 📈 Statistics

The dashboard shows:
- **Total Services**: Count of all services
- **Active Services**: Count of active services
- **Inactive Services**: Count of inactive services

## 🎨 Customization

### Styling
All styles use Tailwind CSS and shadcn/ui theme.
Modify colors in `tailwind.config.ts`.

### Add New Fields
1. Update `ClientServiceDTO` interface in API file
2. Update backend entity and DTO
3. Add form field in dashboard page
4. Update form data handling
5. Add to table display

### Change Validation
Modify input types and validation in the form:
```tsx
<Input
  type="email"
  required
  pattern="..."
/>
```

## 🚀 Deployment

### Development
```bash
cd dashboard-meuble
npm run dev
```

### Production
```bash
cd dashboard-meuble
npm run build
npm start
```

### Environment Variables
```env
NEXT_PUBLIC_API_URL=http://localhost:8089
```

## 📋 Checklist

When setting up:
- [ ] Backend is running
- [ ] Database has client_service table
- [ ] CORS is configured
- [ ] Redux store includes clientService reducer
- [ ] Navigation includes Client Service link
- [ ] Environment variables are set

When creating a service:
- [ ] Fill all required fields
- [ ] Add logo URL for branding
- [ ] Add social media links
- [ ] Set correct working hours
- [ ] Mark as active
- [ ] Verify on frontend

## 🎉 Success!

Your Client Service CRUD is now fully integrated and ready to use!

Access it at: `http://localhost:3000/dashboard/client-service`

All changes will be reflected on the frontend automatically.

