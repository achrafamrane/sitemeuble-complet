import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as authApi from '@/lib/api/auth'
import { ApiError } from '@/lib/api/config'
import { refreshAccessToken, isTokenExpired } from '@/lib/utils/auth'

// Async thunk for login
export const performLogin = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.login({
        emailOrUsername: credentials.email,
        password: credentials.password
      });
      return response;
    } catch (error) {
      if (error instanceof ApiError) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('An unknown error occurred');
    }
  }
);

// Async thunk for refreshing access token
export const refreshAccessTokenThunk = createAsyncThunk(
  'auth/refreshToken',
  async (refreshToken: string, { rejectWithValue }) => {
    try {
      const response = await authApi.refreshToken(refreshToken);
      return response;
    } catch (error) {
      if (error instanceof ApiError) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('Failed to refresh token');
    }
  }
);

interface User {
  id: number
  email: string
  name: string
}

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.accessToken = null
      state.refreshToken = null
      state.user = null
      state.isAuthenticated = false

      // Clear localStorage
      if (typeof window !== "undefined") {
        localStorage.removeItem("access_token")
        localStorage.removeItem("refresh_token")
        localStorage.removeItem("auth_user")
        
        // Also clear cookies
        document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
        document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
      }
    },
    restoreAuth: (state) => {
      // Restore from localStorage or cookies
      if (typeof window !== "undefined") {
        let accessToken = localStorage.getItem("access_token")
        let refreshToken = localStorage.getItem("refresh_token")
        let userStr = localStorage.getItem("auth_user")

        // If not in localStorage, check cookies
        if (!accessToken) {
          const tokenCookie = document.cookie
            .split('; ')
            .find(row => row.startsWith('access_token='))
          if (tokenCookie) {
            accessToken = tokenCookie.split('=')[1]
          }
        }
        
        if (!refreshToken) {
          const refreshCookie = document.cookie
            .split('; ')
            .find(row => row.startsWith('refresh_token='))
          if (refreshCookie) {
            refreshToken = refreshCookie.split('=')[1]
          }
        }

        // Validate tokens before restoring
        if (accessToken && refreshToken) {
          // Check if access token is expired
          if (isTokenExpired(accessToken)) {
            // If access token is expired but we have a refresh token, try to refresh
            refreshAccessToken(refreshToken)
              .then(result => {
                if (result) {
                  state.accessToken = result.accessToken
                  state.isAuthenticated = true
                  
                  // Update storage
                  if (typeof window !== "undefined") {
                    localStorage.setItem("access_token", result.accessToken)
                    document.cookie = `access_token=${result.accessToken}; path=/; max-age=86400; SameSite=Lax`
                  }
                } else {
                  // If refresh failed, clear all tokens
                  state.accessToken = null
                  state.refreshToken = null
                  state.user = null
                  state.isAuthenticated = false
                  
                  // Clear storage
                  if (typeof window !== "undefined") {
                    localStorage.removeItem("access_token")
                    localStorage.removeItem("refresh_token")
                    localStorage.removeItem("auth_user")
                    document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
                    document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
                  }
                }
              })
              .catch(() => {
                // If refresh failed, clear all tokens
                state.accessToken = null
                state.refreshToken = null
                state.user = null
                state.isAuthenticated = false
                
                // Clear storage
                if (typeof window !== "undefined") {
                  localStorage.removeItem("access_token")
                  localStorage.removeItem("refresh_token")
                  localStorage.removeItem("auth_user")
                  document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
                  document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
                }
              });
          } else {
            // Access token is valid
            state.accessToken = accessToken
            state.refreshToken = refreshToken
            if (userStr) {
              state.user = JSON.parse(userStr)
            }
            state.isAuthenticated = true
          }
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(performLogin.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(performLogin.fulfilled, (state, action) => {
        state.loading = false
        state.accessToken = action.payload.accessToken
        state.refreshToken = action.payload.refreshToken
        state.user = {
          id: action.payload.id,
          email: action.payload.email,
          name: action.payload.firstName + ' ' + action.payload.lastName,
        }
        state.isAuthenticated = true
        state.error = null

        // Store in localStorage
        if (typeof window !== "undefined") {
          localStorage.setItem("access_token", action.payload.accessToken)
          localStorage.setItem("refresh_token", action.payload.refreshToken)
          localStorage.setItem("auth_user", JSON.stringify(state.user))
          
          // Also set cookies for middleware check
          document.cookie = `access_token=${action.payload.accessToken}; path=/; max-age=86400; SameSite=Lax`
          document.cookie = `refresh_token=${action.payload.refreshToken}; path=/; max-age=604800; SameSite=Lax`
        }
      })
      .addCase(performLogin.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Login failed'
      })
      // Refresh token
      .addCase(refreshAccessTokenThunk.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken
        // Keep the same refresh token
        state.isAuthenticated = true
        state.error = null

        // Update localStorage
        if (typeof window !== "undefined") {
          localStorage.setItem("access_token", action.payload.accessToken)
          
          // Also set cookies for middleware check
          document.cookie = `access_token=${action.payload.accessToken}; path=/; max-age=86400; SameSite=Lax`
        }
      })
      .addCase(refreshAccessTokenThunk.rejected, (state, action) => {
        state.accessToken = null
        state.refreshToken = null
        state.isAuthenticated = false
        state.error = action.error.message || 'Session expired'

        // Clear localStorage
        if (typeof window !== "undefined") {
          localStorage.removeItem("access_token")
          localStorage.removeItem("refresh_token")
          localStorage.removeItem("auth_user")
          
          // Also clear cookies
          document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
          document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
        }
      })
  },
})

export const { logout, restoreAuth } = authSlice.actions
export { performLogin as login, refreshAccessTokenThunk as refreshToken }
export default authSlice.reducer