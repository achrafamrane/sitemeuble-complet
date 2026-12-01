import { apiFetch, API_CONFIG } from "./config";

export interface LoginRequest {
  emailOrUsername: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface JwtResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface MessageResponse {
  message: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
}

// Login user
export async function login(credentials: LoginRequest): Promise<JwtResponse> {
  return apiFetch<JwtResponse>(`${API_CONFIG.ENDPOINTS.AUTH}/signin`, {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

// Register user
export async function register(userData: SignupRequest): Promise<MessageResponse> {
  return apiFetch<MessageResponse>(`${API_CONFIG.ENDPOINTS.AUTH}/signup`, {
    method: 'POST',
    body: JSON.stringify(userData),
  });
}

// Refresh access token
export async function refreshToken(refreshToken: string): Promise<JwtResponse> {
  return apiFetch<JwtResponse>(`${API_CONFIG.ENDPOINTS.AUTH}/refresh-token`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${refreshToken}`,
    },
  });
}

// Get user profile
export async function getUserProfile(accessToken: string): Promise<UserProfile> {
  return apiFetch<UserProfile>(`${API_CONFIG.ENDPOINTS.AUTH}/profile`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });
}