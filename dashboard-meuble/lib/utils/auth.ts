import * as authApi from '@/lib/api/auth';

// Check if token is expired
export function isTokenExpired(token: string): boolean {
  if (!token) return true;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiry = payload.exp;
    return Math.floor(Date.now() / 1000) >= expiry;
  } catch (error) {
    console.error('Error parsing token:', error);
    return true;
  }
}

// Refresh access token
export async function refreshAccessToken(refreshToken: string): Promise<{ accessToken: string } | null> {
  if (!refreshToken) return null;
  
  try {
    const response = await authApi.refreshToken(refreshToken);
    return {
      accessToken: response.accessToken
    };
  } catch (error) {
    console.error('Error refreshing token:', error);
    return null;
  }
}

// Get user profile
export async function getUserProfile(accessToken: string) {
  try {
    const profile = await authApi.getUserProfile(accessToken);
    return profile;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}