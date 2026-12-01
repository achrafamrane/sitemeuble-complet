import { isTokenExpired } from '@/lib/utils/auth';
import { apiFetch } from './config';

// Dynamic getter for Redux store to break circular dependencies (store -> slice -> api -> client -> store)
let storeInstance: any = null;

async function getStore() {
  if (storeInstance) return storeInstance;
  if (typeof window !== 'undefined') {
    try {
      const mod = await import('@/lib/store');
      storeInstance = mod.store;
      return storeInstance;
    } catch {
      return null;
    }
  }
  return null;
}

function getTokens(): { accessToken: string | null; refreshTokenValue: string | null } {
  if (typeof window === 'undefined') {
    return { accessToken: null, refreshTokenValue: null };
  }

  let accessToken = localStorage.getItem('token');
  let refreshTokenValue = localStorage.getItem('refresh_token');

  if (!accessToken) {
    const match = document.cookie.match(/(?:^|;\s*)token=([^;]+)/);
    if (match) accessToken = decodeURIComponent(match[1]);
  }
  if (!refreshTokenValue) {
    const match = document.cookie.match(/(?:^|;\s*)refresh_token=([^;]+)/);
    if (match) refreshTokenValue = decodeURIComponent(match[1]);
  }

  return { accessToken, refreshTokenValue };
}

async function handleTokenRefresh(refreshTokenValue: string): Promise<string | null> {
  try {
    const { refreshAccessToken } = await import('@/lib/utils/auth');
    const result = await refreshAccessToken(refreshTokenValue);
    if (result?.accessToken) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', result.accessToken);
        document.cookie = `token=${result.accessToken}; path=/; max-age=86400; SameSite=Lax`;
      }
      const store = await getStore();
      if (store) {
        store.dispatch({
          type: 'auth/refreshToken/fulfilled',
          payload: { accessToken: result.accessToken, refreshToken: refreshTokenValue }
        });
      }
      return result.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

function handleLogout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    document.cookie = 'token=; path=/; max-age=0';
    document.cookie = 'refresh_token=; path=/; max-age=0';
  }
  getStore().then(store => {
    if (store) {
      store.dispatch({ type: 'auth/logout' });
    }
  }).catch(() => {});
}

// Enhanced API client with automatic token refresh
export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let { accessToken, refreshTokenValue } = getTokens();

  // If store is available, check for more up-to-date tokens
  const store = await getStore();
  if (store) {
    const state = store.getState?.();
    if (state?.auth?.accessToken) {
      accessToken = state.auth.accessToken;
    }
    if (state?.auth?.refreshToken) {
      refreshTokenValue = state.auth.refreshToken;
    }
  }

  // Check if access token is expired and we have a refresh token
  if (accessToken && isTokenExpired(accessToken) && refreshTokenValue) {
    const newAccessToken = await handleTokenRefresh(refreshTokenValue);
    if (newAccessToken) {
      accessToken = newAccessToken;
    } else {
      handleLogout();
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
    if (error?.statusCode === 401 && refreshTokenValue) {
      const newAccessToken = await handleTokenRefresh(refreshTokenValue);
      if (newAccessToken) {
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
        handleLogout();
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
