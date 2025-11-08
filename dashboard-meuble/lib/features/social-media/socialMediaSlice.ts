import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as clientServiceApi from "@/lib/api/client-service"
import type { ClientServiceDTO } from "@/lib/api/client-service"

export interface SocialMedia {
  id: string
  platform: string
  url: string
  visible: boolean
  fieldName: keyof ClientServiceDTO // Field name in ClientService for updating
}

interface SocialMediaState {
  items: SocialMedia[]
  loading: boolean
  error: string | null
  clientServiceId: number | null
}

const initialState: SocialMediaState = {
  items: [],
  loading: false,
  error: null,
  clientServiceId: null,
}

// Convert ClientServiceDTO to SocialMedia array
const convertClientServiceToSocialMedia = (clientService: ClientServiceDTO): SocialMedia[] => {
  const platforms = [
    { name: "Website", field: "websiteUrl" as keyof ClientServiceDTO, id: "website" },
    { name: "Facebook", field: "facebookUrl" as keyof ClientServiceDTO, id: "facebook" },
    { name: "Instagram", field: "instagramUrl" as keyof ClientServiceDTO, id: "instagram" },
    { name: "Twitter", field: "twitterUrl" as keyof ClientServiceDTO, id: "twitter" },
    { name: "LinkedIn", field: "linkedinUrl" as keyof ClientServiceDTO, id: "linkedin" },
    { name: "YouTube", field: "youtubeUrl" as keyof ClientServiceDTO, id: "youtube" },
    { name: "TikTok", field: "tiktokUrl" as keyof ClientServiceDTO, id: "tiktok" },
  ]

  return platforms.map((platform) => {
    const url = (clientService[platform.field] as string | undefined) || ""
    return {
      id: platform.id,
      platform: platform.name,
      url: url,
      visible: !!url && url.trim() !== "", // Visible if URL exists and is not empty
      fieldName: platform.field,
    }
  })
}

// Fetch social media from active client service
export const fetchSocialMedia = createAsyncThunk(
  'socialMedia/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const clientService = await clientServiceApi.getActiveClientService()
      if (!clientService) {
        // Try to get the first client service if no active one
        const services = await clientServiceApi.getAllClientServices()
        if (services.length === 0) {
          return { items: [], clientServiceId: null }
        }
        const firstService = services[0]
        return {
          items: convertClientServiceToSocialMedia(firstService),
          clientServiceId: firstService.id || null,
        }
      }
      return {
        items: convertClientServiceToSocialMedia(clientService),
        clientServiceId: clientService.id || null,
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch social media')
    }
  }
)

// Update social media URL
export const updateSocialMediaUrl = createAsyncThunk(
  'socialMedia/update',
  async (
    { id, url, fieldName, clientServiceId }: { 
      id: string
      url: string
      fieldName: keyof ClientServiceDTO
      clientServiceId: number
    },
    { rejectWithValue }
  ) => {
    try {
      // Get current client service
      const currentService = await clientServiceApi.getClientServiceById(clientServiceId)
      
      // Update the specific field
      const updatedService: Partial<ClientServiceDTO> = {
        ...currentService,
        [fieldName]: url || undefined,
      }

      // Remove id, createdAt, updatedAt from the update payload
      const { id: _, createdAt, updatedAt, ...updatePayload } = updatedService

      // Update client service
      const updated = await clientServiceApi.updateClientService(
        clientServiceId,
        updatePayload as Omit<ClientServiceDTO, 'id' | 'createdAt' | 'updatedAt'>
      )

      // Convert back to social media format
      const socialMedia = convertClientServiceToSocialMedia(updated)
      const updatedItem = socialMedia.find((item) => item.id === id)

      return {
        item: updatedItem || { id, platform: "", url, visible: !!url, fieldName },
        clientServiceId: updated.id || clientServiceId,
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update social media')
    }
  }
)

const socialMediaSlice = createSlice({
  name: "socialMedia",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch social media
      .addCase(fetchSocialMedia.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchSocialMedia.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.items
        state.clientServiceId = action.payload.clientServiceId
      })
      .addCase(fetchSocialMedia.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      // Update social media
      .addCase(updateSocialMediaUrl.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateSocialMediaUrl.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex((item) => item.id === action.payload.item.id)
        if (index !== -1) {
          state.items[index] = action.payload.item
        } else {
          state.items.push(action.payload.item)
        }
        state.clientServiceId = action.payload.clientServiceId
      })
      .addCase(updateSocialMediaUrl.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
  },
})

export const { clearError } = socialMediaSlice.actions
export default socialMediaSlice.reducer
