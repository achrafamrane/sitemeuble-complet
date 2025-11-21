# JWT Authentication API Documentation

This document describes the JWT-based authentication system implemented for the site backend.

## Overview

The authentication system uses JSON Web Tokens (JWT) to secure the API. It provides endpoints for user registration, login, and profile retrieval.

## Technologies Used

- Spring Security
- JWT (JSON Web Tokens)
- BCrypt for password encoding

## Configuration

The JWT configuration is set in `application.yml`:

```yaml
app:
  jwtSecret: 843567893696976453275374857976987987654321
  jwtExpirationMs: 86400000 # 24 hours
```

## API Endpoints

### 1. User Registration

**Endpoint:** `POST /api/auth/signup`

**Description:** Register a new admin user

**Request Body:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "firstName": "string (optional)",
  "lastName": "string (optional)"
}
```

**Response:**
```json
{
  "message": "User registered successfully!"
}
```

**Possible Errors:**
- 400: "Error: Username is already taken!"
- 400: "Error: Email is already in use!"

### 2. User Login

**Endpoint:** `POST /api/auth/signin`

**Description:** Authenticate user and return JWT token

**Request Body:**
```json
{
  "emailOrUsername": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "token": "string",
  "type": "Bearer",
  "id": 1,
  "username": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string"
}
```

**Possible Errors:**
- 401: Invalid credentials

### 3. Get User Profile

**Endpoint:** `GET /api/auth/profile`

**Description:** Get authenticated user's profile information

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Response:**
```json
{
  "id": 1,
  "username": "string",
  "email": "string"
}
```

**Possible Errors:**
- 401: Invalid or missing token

## Usage Examples

### Registration
```bash
curl -X POST http://localhost:8089/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "password": "password123",
    "firstName": "Admin",
    "lastName": "User"
  }'
```

### Login
```bash
curl -X POST http://localhost:8089/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "emailOrUsername": "admin",
    "password": "password123"
  }'
```

### Access Protected Resource
```bash
curl -X GET http://localhost:8089/api/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

## Security Features

1. **Password Encryption:** All passwords are encrypted using BCrypt
2. **JWT Tokens:** Secure authentication with expiration
3. **CORS Configuration:** Proper CORS handling for web applications
4. **Role-based Access:** Basic role management (ROLE_ADMIN for all users)
5. **Input Validation:** Request validation using Bean Validation

## Database Schema

The authentication system uses the `admin_users` table with the following structure:

```sql
CREATE TABLE admin_users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(120) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP
);
```

## Error Handling

The system provides comprehensive error handling:
- Authentication failures return 401 Unauthorized
- Validation errors return 400 Bad Request
- Internal errors return 500 Internal Server Error

All error responses follow a consistent format:
```json
{
  "status": 401,
  "error": "Unauthorized",
  "message": "Error message",
  "path": "/api/auth/signin"
}
```