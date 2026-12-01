import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as clientServiceApi from "@/lib/api/client-service"

export interface ClientService {
  id: number
  companyName: string
  companyNameAr?: string
  subtitle?: string
  subtitleAr?: string
  showAddToCart?: boolean
  address: string
  phone: string
  email: string
  workingDays: string
  workingHours: string
  logoUrl?: string
  logoAltText?: string
  experienceYears?: number
  experienceDescription?: string
  experienceDescriptionAr?: string
  facebookUrl?: string
  instagramUrl?: string
  twitterUrl?: string
  linkedinUrl?: string
  youtubeUrl?: string
  tiktokUrl?: string
  websiteUrl?: string
  active: boolean
  createdAt?: string
  updatedAt?: string
}

interface ClientServiceState {
  items: ClientService[]
  activeService: ClientService | null
  loading: boolean
  error: string | null
  currentService: ClientService | null
}

const initialState: ClientServiceState = {
  items: [],
  activeService: null,
  loading: false,
  error: null,
  currentService: null,
}

// Async Thunks
export const fetchClientServices = createAsyncThunk(
  'clientService/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const services = await clientServiceApi.getAllClientServices()
      return services
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch client services')
    }
  }
)

export const fetchActiveClientService = createAsyncThunk(
  'clientService/fetchActive',
  async (_, { rejectWithValue }) => {
    try {
      const service = await clientServiceApi.getActiveClientService()
      return service
    } catch (error: any) {
      // Don't reject if no active service found (404), just return null
      if (error.statusCode === 404) {
        return null
      }
      return rejectWithValue(error.message || 'Failed to fetch active client service')
    }
  }
)

export const createClientService = createAsyncThunk(
  'clientService/create',
  async (service: Omit<ClientService, 'id' | 'createdAt' | 'updatedAt'>, { rejectWithValue }) => {
    try {
      const newService = await clientServiceApi.createClientService(service)
      return newService
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create client service')
    }
  }
)

export const updateClientService = createAsyncThunk(
  'clientService/update',
  async ({ id, service }: { id: number; service: Omit<ClientService, 'id' | 'createdAt' | 'updatedAt'> }, { rejectWithValue }) => {
    try {
      const updatedService = await clientServiceApi.updateClientService(id, service)
      return updatedService
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update client service')
    }
  }
)

export const deleteClientService = createAsyncThunk(
  'clientService/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await clientServiceApi.deleteClientService(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete client service')
    }
  }
)

export const activateClientService = createAsyncThunk(
  'clientService/activate',
  async (id: number, { rejectWithValue }) => {
    try {
      const activatedService = await clientServiceApi.activateClientService(id)
      return activatedService
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to activate client service')
    }
  }
)

export const deactivateClientService = createAsyncThunk(
  'clientService/deactivate',
  async (id: number, { rejectWithValue }) => {
    try {
      const deactivatedService = await clientServiceApi.deactivateClientService(id)
      return deactivatedService
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to deactivate client service')
    }
  }
)

// Slice
const clientServiceSlice = createSlice({
  name: 'clientService',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    setCurrentService: (state, action: PayloadAction<ClientService | null>) => {
      state.currentService = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all client services
      .addCase(fetchClientServices.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchClientServices.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload as ClientService[]
      })
      .addCase(fetchClientServices.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Fetch active client service
      .addCase(fetchActiveClientService.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchActiveClientService.fulfilled, (state, action) => {
        state.loading = false
        state.activeService = action.payload as ClientService | null
      })
      .addCase(fetchActiveClientService.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Create client service
      .addCase(createClientService.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createClientService.fulfilled, (state, action) => {
        state.loading = false
        state.items.push(action.payload as ClientService)
      })
      .addCase(createClientService.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Update client service
      .addCase(updateClientService.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateClientService.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload as ClientService
        }
        if (state.activeService?.id === action.payload.id) {
          state.activeService = action.payload as ClientService
        }
      })
      .addCase(updateClientService.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Delete client service
      .addCase(deleteClientService.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteClientService.fulfilled, (state, action) => {
        state.loading = false
        state.items = state.items.filter(item => item.id !== action.payload)
        if (state.activeService?.id === action.payload) {
          state.activeService = null
        }
      })
      .addCase(deleteClientService.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Activate client service
      .addCase(activateClientService.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(activateClientService.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload as ClientService
        }
        state.activeService = action.payload as ClientService
      })
      .addCase(activateClientService.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Deactivate client service
      .addCase(deactivateClientService.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deactivateClientService.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload as ClientService
        }
        if (state.activeService?.id === action.payload.id) {
          state.activeService = null
        }
      })
      .addCase(deactivateClientService.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
  },
})

export const { clearError, setCurrentService } = clientServiceSlice.actions
export default clientServiceSlice.reducer

