import { store } from '@/lib/store';
import { refreshToken } from '@/lib/features/auth/authSlice';
import { isTokenExpired } from '@/lib/utils/auth';
import { apiFetch, API_CONFIG } from './config';

// Enhanced API client with automatic token refresh
export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const state = store.getState();
  let accessToken = state.auth.accessToken;
  const refreshTokenValue = state.auth.refreshToken;

  // Check if access token is expired and we have a refresh token
  if (accessToken && isTokenExpired(accessToken) && refreshTokenValue) {
    try {
      // Dispatch refresh token action
      const result = await store.dispatch(refreshToken(refreshTokenValue));
      
      if (refreshToken.fulfilled.match(result)) {
        accessToken = result.payload.accessToken;
      } else {
        // If refresh fails, logout user
        store.dispatch({ type: 'auth/logout' });
        throw new Error('Session expired. Please log in again.');
      }
    } catch (error) {
      // If refresh fails, logout user
      store.dispatch({ type: 'auth/logout' });
      throw new Error('Session expired. Please log in again.');
    }
  }

  // Add authorization header if we have an access token
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
    ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {}),
  };

  // Make the API request
  try {
    return await apiFetch<T>(endpoint, {
      ...options,
      headers,
    });
  } catch (error: any) {
    // If we get a 401 Unauthorized, try to refresh token and retry
    if (error.statusCode === 401 && refreshTokenValue) {
      try {
        // Dispatch refresh token action
        const result = await store.dispatch(refreshToken(refreshTokenValue));
        
        if (refreshToken.fulfilled.match(result)) {
          const newAccessToken = result.payload.accessToken;
          
          // Retry the original request with new token
          const retryHeaders = {
            'Content-Type': 'application/json',
            ...options.headers,
            'Authorization': `Bearer ${newAccessToken}`,
          };
          
          return await apiFetch<T>(endpoint, {
            ...options,
            headers: retryHeaders,
          });
        } else {
          // If refresh fails, logout user
          store.dispatch({ type: 'auth/logout' });
          throw new Error('Session expired. Please log in again.');
        }
      } catch (refreshError) {
        // If refresh fails, logout user
        store.dispatch({ type: 'auth/logout' });
        throw new Error('Session expired. Please log in again.');
      }
    }
    
    throw error;
  }
}

// Convenience methods
export const apiClientGet = <T>(endpoint: string) => apiClient<T>(endpoint, { method: 'GET' });
export const apiClientPost = <T>(endpoint: string, data: any) => apiClient<T>(endpoint, { method: 'POST', body: JSON.stringify(data) });
export const apiClientPut = <T>(endpoint: string, data: any) => apiClient<T>(endpoint, { method: 'PUT', body: JSON.stringify(data) });
export const apiClientDelete = <T>(endpoint: string) => apiClient<T>(endpoint, { method: 'DELETE' });