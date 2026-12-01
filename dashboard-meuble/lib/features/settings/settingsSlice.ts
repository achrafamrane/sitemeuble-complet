import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as settingsApi from "@/lib/api/settings"

export interface CompanySettings {
  id: number
  companyName: string
  companyNameAr?: string
  subtitle?: string
  subtitleAr?: string
  showAddToCart?: boolean
  companyEmail: string
  companyPhone: string
  companyAddress?: string
  companyDescription?: string
  companyDescriptionAr?: string
  experienceDescription?: string
  experienceDescriptionAr?: string
  experienceYears?: number
  supportHours?: string
  isActive: boolean
}

interface SettingsState {
  companySettings: CompanySettings | null
  allSettings: CompanySettings[]
  loading: boolean
  error: string | null
}

const initialState: SettingsState = {
  companySettings: null,
  allSettings: [],
  loading: false,
  error: null,
}

// Async Thunks
export const fetchActiveSettings = createAsyncThunk(
  'settings/fetchActive',
  async (_, { rejectWithValue }) => {
    try {
      const settings = await settingsApi.getActiveClientService()
      return settings
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch active settings')
    }
  }
)

export const fetchAllSettings = createAsyncThunk(
  'settings/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const settings = await settingsApi.getAllClientServices()
      return settings
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch all settings')
    }
  }
)

export const fetchSettingsById = createAsyncThunk(
  'settings/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const settings = await settingsApi.getClientServiceById(id)
      return settings
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch settings')
    }
  }
)

export const createSettings = createAsyncThunk(
  'settings/create',
  async (settings: Partial<CompanySettings>, { rejectWithValue }) => {
    try {
      const newSettings = await settingsApi.createClientService(settings)
      return newSettings
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create settings')
    }
  }
)

export const updateSettings = createAsyncThunk(
  'settings/update',
  async ({ id, settings }: { id: number; settings: Partial<CompanySettings> }, { rejectWithValue }) => {
    try {
      const updatedSettings = await settingsApi.updateClientService(id, settings)
      return updatedSettings
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update settings')
    }
  }
)

export const deleteSettings = createAsyncThunk(
  'settings/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await settingsApi.deleteClientService(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete settings')
    }
  }
)

export const activateSettings = createAsyncThunk(
  'settings/activate',
  async (id: number, { rejectWithValue }) => {
    try {
      const activatedSettings = await settingsApi.activateClientService(id)
      return activatedSettings
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to activate settings')
    }
  }
)

export const deactivateSettings = createAsyncThunk(
  'settings/deactivate',
  async (id: number, { rejectWithValue }) => {
    try {
      const deactivatedSettings = await settingsApi.deactivateClientService(id)
      return deactivatedSettings
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to deactivate settings')
    }
  }
)

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Fetch active settings
    builder.addCase(fetchActiveSettings.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchActiveSettings.fulfilled, (state, action) => {
      state.loading = false
      state.companySettings = { ...action.payload, id: action.payload.id! }
    })
    builder.addCase(fetchActiveSettings.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch all settings
    builder.addCase(fetchAllSettings.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchAllSettings.fulfilled, (state, action) => {
      state.loading = false
      state.allSettings = action.payload.map(s => ({ ...s, id: s.id! }))
    })
    builder.addCase(fetchAllSettings.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch settings by ID
    builder.addCase(fetchSettingsById.fulfilled, (state, action) => {
      state.companySettings = { ...action.payload, id: action.payload.id! }
    })

    // Create settings
    builder.addCase(createSettings.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(createSettings.fulfilled, (state, action) => {
      state.loading = false
      state.allSettings.push({ ...action.payload, id: action.payload.id! })
    })
    builder.addCase(createSettings.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Update settings
    builder.addCase(updateSettings.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(updateSettings.fulfilled, (state, action) => {
      state.loading = false
      const index = state.allSettings.findIndex((s) => s.id === action.payload.id)
      if (index !== -1) {
        state.allSettings[index] = { ...action.payload, id: action.payload.id! }
      }
      if (state.companySettings?.id === action.payload.id) {
        state.companySettings = { ...action.payload, id: action.payload.id! }
      }
    })
    builder.addCase(updateSettings.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Delete settings
    builder.addCase(deleteSettings.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(deleteSettings.fulfilled, (state, action) => {
      state.loading = false
      state.allSettings = state.allSettings.filter((s) => s.id !== action.payload)
      if (state.companySettings?.id === action.payload) {
        state.companySettings = null
      }
    })
    builder.addCase(deleteSettings.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Activate settings
    builder.addCase(activateSettings.fulfilled, (state, action) => {
      const index = state.allSettings.findIndex((s) => s.id === action.payload.id)
      if (index !== -1) {
        state.allSettings[index] = { ...action.payload, id: action.payload.id! }
      }
      state.companySettings = { ...action.payload, id: action.payload.id! }
    })

    // Deactivate settings
    builder.addCase(deactivateSettings.fulfilled, (state, action) => {
      const index = state.allSettings.findIndex((s) => s.id === action.payload.id)
      if (index !== -1) {
        state.allSettings[index] = { ...action.payload, id: action.payload.id! }
      }
      if (state.companySettings?.id === action.payload.id) {
        state.companySettings = null
      }
    })
  },
})

export const { clearError } = settingsSlice.actions
export default settingsSlice.reducer
