# Client Service API Examples

## Overview
The Client Service API allows you to manage company information including contact details, working hours, social networks, logo, and experience.

## API Endpoints

### Base URL
```
/api/client-service
```

## Examples

### 1. Create a new client service
```bash
POST /api/client-service
Content-Type: application/json

{
  "companyName": "Meuble Amrane",
  "address": "123 Rue de la Paix, Alger, Algérie",
  "phone": "+213 21 123 456",
  "email": "contact@meubleamrane.com",
  "workingDays": "Lundi-Vendredi",
  "workingHours": "08:00-17:00",
  "logoUrl": "https://example.com/logo.png",
  "logoAltText": "Logo Meuble Amrane",
  "experienceYears": 15,
  "experienceDescription": "Spécialisé dans la fabrication de meubles sur mesure depuis 2008",
  "facebookUrl": "https://facebook.com/meubleamrane",
  "instagramUrl": "https://instagram.com/meubleamrane",
  "linkedinUrl": "https://linkedin.com/company/meubleamrane",
  "websiteUrl": "https://meubleamrane.com"
}
```

### 2. Get active client service
```bash
GET /api/client-service/active
```

### 3. Get all client services
```bash
GET /api/client-service
```

### 4. Get client service by ID
```bash
GET /api/client-service/1
```

### 5. Search client services by company name
```bash
GET /api/client-service/search?companyName=Amrane
```

### 6. Get client services by experience
```bash
GET /api/client-service/experience/10
```

### 7. Update client service
```bash
PUT /api/client-service/1
Content-Type: application/json

{
  "companyName": "Meuble Amrane",
  "address": "456 Nouvelle Adresse, Alger, Algérie",
  "phone": "+213 21 789 012",
  "email": "info@meubleamrane.com",
  "workingDays": "Lundi-Samedi",
  "workingHours": "08:00-18:00",
  "experienceYears": 16,
  "experienceDescription": "Spécialisé dans la fabrication de meubles sur mesure depuis 2008. Plus de 1000 projets réalisés."
}
```

### 8. Deactivate client service
```bash
PUT /api/client-service/1/deactivate
```

### 9. Activate client service
```bash
PUT /api/client-service/1/activate
```

### 10. Delete client service
```bash
DELETE /api/client-service/1
```

## Response Examples

### Success Response (200/201)
```json
{
  "id": 1,
  "companyName": "Meuble Amrane",
  "address": "123 Rue de la Paix, Alger, Algérie",
  "phone": "+213 21 123 456",
  "email": "contact@meubleamrane.com",
  "workingDays": "Lundi-Vendredi",
  "workingHours": "08:00-17:00",
  "logoUrl": "https://example.com/logo.png",
  "logoAltText": "Logo Meuble Amrane",
  "experienceYears": 15,
  "experienceDescription": "Spécialisé dans la fabrication de meubles sur mesure depuis 2008",
  "facebookUrl": "https://facebook.com/meubleamrane",
  "instagramUrl": "https://instagram.com/meubleamrane",
  "linkedinUrl": "https://linkedin.com/company/meubleamrane",
  "websiteUrl": "https://meubleamrane.com",
  "active": true,
  "createdAt": "2024-01-15T10:30:00",
  "updatedAt": "2024-01-15T10:30:00"
}
```

### Error Response (400/404/409)
```json
{
  "error": "Une entreprise avec ce nom existe déjà"
}
```

## Field Descriptions

- **companyName**: Company name (required, unique, max 200 chars)
- **address**: Full address (required, max 500 chars)
- **phone**: Phone number (required, unique, format: +213 21 123 456)
- **email**: Email address (required, unique, valid email format)
- **workingDays**: Working days (required, e.g., "Lundi-Vendredi")
- **workingHours**: Working hours (required, e.g., "08:00-17:00")
- **logoUrl**: URL to company logo (optional)
- **logoAltText**: Alt text for logo (optional)
- **experienceYears**: Years of experience (optional, default 0)
- **experienceDescription**: Description of experience (optional)
- **facebookUrl**: Facebook page URL (optional)
- **instagramUrl**: Instagram profile URL (optional)
- **twitterUrl**: Twitter profile URL (optional)
- **linkedinUrl**: LinkedIn company page URL (optional)
- **youtubeUrl**: YouTube channel URL (optional)
- **websiteUrl**: Company website URL (optional)
- **active**: Whether the service is active (default true)

## Validation Rules

1. Company name, address, phone, email, working days, and working hours are required
2. Company name, email, and phone must be unique
3. Phone format must match: `^[+]?[0-9\\s\\-\\(\\)]{8,20}$`
4. Email must be a valid email format
5. Experience years cannot be negative
6. All URL fields are optional but should be valid URLs if provided
