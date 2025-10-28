import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

interface User {
  id: string
  email: string
  name: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action: PayloadAction<{ email: string; password: string }>) => {
      // Mock JWT token
      const mockToken = `mock-jwt-token-${Date.now()}`
      const mockUser = {
        id: "1",
        email: action.payload.email,
        name: "Admin User",
      }

      state.token = mockToken
      state.user = mockUser
      state.isAuthenticated = true

      // Store in localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem("auth_token", mockToken)
        localStorage.setItem("auth_user", JSON.stringify(mockUser))
      }
    },
    logout: (state) => {
      state.token = null
      state.user = null
      state.isAuthenticated = false

      // Clear localStorage
      if (typeof window !== "undefined") {
        localStorage.removeItem("auth_token")
        localStorage.removeItem("auth_user")
      }
    },
    restoreAuth: (state) => {
      // Restore from localStorage
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("auth_token")
        const userStr = localStorage.getItem("auth_user")

        if (token && userStr) {
          state.token = token
          state.user = JSON.parse(userStr)
          state.isAuthenticated = true
        }
      }
    },
  },
})

export const { login, logout, restoreAuth } = authSlice.actions
export default authSlice.reducer
