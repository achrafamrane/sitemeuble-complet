import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export type ThemeMode = "light" | "dark"
export type AccentColor = "yellow" | "gold" | "blue" | "green"
export type BackgroundTexture = "solid" | "gradient" | "dots" | "grid"

interface ThemeState {
  mode: ThemeMode
  accentColor: AccentColor
  backgroundTexture: BackgroundTexture
}

const initialState: ThemeState = {
  mode: "light",
  accentColor: "yellow",
  backgroundTexture: "solid",
}

// Load from localStorage if available
const loadThemeFromStorage = (): ThemeState => {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("theme_preferences")
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch {
        return initialState
      }
    }
  }
  return initialState
}

// Initialize with default state to avoid hydration mismatch
// Theme will be restored from localStorage on client side
const themeSlice = createSlice({
  name: "theme",
  initialState: typeof window !== "undefined" ? loadThemeFromStorage() : initialState,
  reducers: {
    setThemeMode: (state, action: PayloadAction<ThemeMode>) => {
      state.mode = action.payload
      if (typeof window !== "undefined") {
        localStorage.setItem("theme_preferences", JSON.stringify(state))
      }
    },
    setAccentColor: (state, action: PayloadAction<AccentColor>) => {
      state.accentColor = action.payload
      if (typeof window !== "undefined") {
        localStorage.setItem("theme_preferences", JSON.stringify(state))
      }
    },
    setBackgroundTexture: (state, action: PayloadAction<BackgroundTexture>) => {
      state.backgroundTexture = action.payload
      if (typeof window !== "undefined") {
        localStorage.setItem("theme_preferences", JSON.stringify(state))
      }
    },
    restoreTheme: (state) => {
      const stored = loadThemeFromStorage()
      state.mode = stored.mode
      state.accentColor = stored.accentColor
      state.backgroundTexture = stored.backgroundTexture
    },
  },
})

export const { setThemeMode, setAccentColor, setBackgroundTexture, restoreTheme } = themeSlice.actions
export default themeSlice.reducer
