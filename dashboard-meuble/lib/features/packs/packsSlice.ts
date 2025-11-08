import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as packsApi from "@/lib/api/packs"
import * as productsApi from "@/lib/api/products"
import type { PackDTO, PackCreateUpdateDTO } from "@/lib/api/packs"

export interface Pack {
  id: number
  name: string
  description: string
  image: string
  products: string[]
  productIds?: number[]
  originalPrice: number
  packPrice: number
  savings: number
  features: string[]
  isAvailable: boolean
  validUntil?: string
  deliveryCompany?: string
  deliveryCompanyId?: number
  createdAt?: string
}

interface PacksState {
  items: Pack[]
  loading: boolean
  error: string | null
  currentPack: Pack | null
  topSelling: Array<{
    id: number
    name: string
    sales: number
  }> | null
}

const initialState: PacksState = {
  items: [],
  loading: false,
  error: null,
  currentPack: null,
  topSelling: null,
}

function packDtoToPack(dto: PackDTO): Pack {
  return {
    id: dto.id!,
    name: dto.name,
    description: dto.description,
    image: dto.image,
    products: dto.products || [],
    originalPrice: dto.originalPrice,
    packPrice: dto.packPrice,
    savings: dto.savings || 0,
    features: dto.features || [],
    isAvailable: dto.isAvailable !== undefined ? dto.isAvailable : true,
    validUntil: dto.validUntil,
    deliveryCompany: dto.deliveryCompany,
  }
}

// Async Thunks
export const fetchPacks = createAsyncThunk(
  'packs/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const packs = await packsApi.getAllPacks()
      return packs
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch packs')
    }
  }
)

export const fetchAvailablePacks = createAsyncThunk(
  'packs/fetchAvailable',
  async (_, { rejectWithValue }) => {
    try {
      const packs = await packsApi.getAvailablePacks()
      return packs
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch available packs')
    }
  }
)

export const fetchPackById = createAsyncThunk(
  'packs/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const pack = await packsApi.getPackById(id)
      return pack
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch pack')
    }
  }
)

export const createPack = createAsyncThunk(
  'packs/create',
  async (packData: { pack: PackCreateUpdateDTO; productIds?: { productId: number; quantity: number }[] }, { rejectWithValue }) => {
    try {
      const newPack = await packsApi.createPack(packData.pack)
      
      // Add products to pack if provided
      if (newPack.id && packData.productIds && packData.productIds.length > 0) {
        // Deduplicate any accidental duplicates from UI state
        const seen = new Set<number>()
        for (const { productId, quantity } of packData.productIds) {
          if (seen.has(productId)) continue
          seen.add(productId)
          try {
            await packsApi.addProductToPack(newPack.id, productId, quantity)
          } catch (err: any) {
            // Continue adding the rest; backend might reject duplicates or invalid items
            // Surface the last error by throwing after loop if needed
          }
        }
        // Fetch the updated pack with products
        const updatedPack = await packsApi.getPackById(newPack.id)
        return updatedPack
      }
      
      return newPack
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create pack')
    }
  }
)

export const updatePack = createAsyncThunk(
  'packs/update',
  async ({ id, pack, productIds }: { id: number; pack: PackCreateUpdateDTO; productIds?: { productId: number; quantity: number }[] }, { rejectWithValue }) => {
    try {
      const updatedPack = await packsApi.updatePack(id, pack)
      
      // If productIds are provided, update pack products
      if (productIds) {
        // First, get current pack to see existing products
        const currentPack = await packsApi.getPackById(id)
        
        // For simplicity, we'll re-add all products
        // In production, you might want to compare and only update differences
        if (productIds.length > 0) {
          for (const { productId, quantity } of productIds) {
            try {
              await packsApi.addProductToPack(id, productId, quantity)
            } catch (error) {
              // Product might already exist, that's okay
              console.warn(`Could not add product ${productId} to pack ${id}`)
            }
          }
        }
        
        // Fetch the updated pack with products
        const finalPack = await packsApi.getPackById(id)
        return finalPack
      }
      
      return updatedPack
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update pack')
    }
  }
)

export const deletePack = createAsyncThunk(
  'packs/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await packsApi.deletePack(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete pack')
    }
  }
)

export const togglePackAvailability = createAsyncThunk(
  'packs/toggleAvailability',
  async (id: number, { rejectWithValue }) => {
    try {
      const updatedPack = await packsApi.togglePackAvailability(id)
      return updatedPack
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to toggle pack availability')
    }
  }
)

export const addProductToPack = createAsyncThunk(
  'packs/addProduct',
  async ({ packId, productId, quantity }: { packId: number; productId: number; quantity?: number }, { rejectWithValue }) => {
    try {
      const updatedPack = await packsApi.addProductToPack(packId, productId, quantity || 1)
      return updatedPack
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to add product to pack')
    }
  }
)

export const removeProductFromPack = createAsyncThunk(
  'packs/removeProduct',
  async ({ packId, productId }: { packId: number; productId: number }, { rejectWithValue }) => {
    try {
      const updatedPack = await packsApi.removeProductFromPack(packId, productId)
      return updatedPack
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to remove product from pack')
    }
  }
)

export const searchPacks = createAsyncThunk(
  'packs/search',
  async (name: string, { rejectWithValue }) => {
    try {
      const packs = await packsApi.searchPacks(name)
      return packs
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to search packs')
    }
  }
)

export const fetchTopSellingPacks = createAsyncThunk(
  'packs/fetchTopSelling',
  async (limit: number = 4, { rejectWithValue }) => {
    try {
      const packs = await productsApi.getTopSellingPacks(limit)
      return packs
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch top selling packs')
    }
  }
)

const packsSlice = createSlice({
  name: "packs",
  initialState,
  reducers: {
    setCurrentPack: (state, action: PayloadAction<Pack | null>) => {
      state.currentPack = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Fetch all packs
    builder.addCase(fetchPacks.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchPacks.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.map(packDtoToPack)
    })
    builder.addCase(fetchPacks.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch available packs
    builder.addCase(fetchAvailablePacks.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchAvailablePacks.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.map(packDtoToPack)
    })
    builder.addCase(fetchAvailablePacks.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch pack by ID
    builder.addCase(fetchPackById.fulfilled, (state, action) => {
      state.currentPack = packDtoToPack(action.payload)
    })

    // Create pack
    builder.addCase(createPack.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(createPack.fulfilled, (state, action) => {
      state.loading = false
      const pack = packDtoToPack(action.payload)
      state.items.push(pack)
    })
    builder.addCase(createPack.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Update pack
    builder.addCase(updatePack.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(updatePack.fulfilled, (state, action) => {
      state.loading = false
      const pack = packDtoToPack(action.payload)
      const index = state.items.findIndex((p) => p.id === pack.id)
      if (index !== -1) {
        state.items[index] = pack
      }
    })
    builder.addCase(updatePack.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Delete pack
    builder.addCase(deletePack.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(deletePack.fulfilled, (state, action) => {
      state.loading = false
      state.items = state.items.filter((p) => p.id !== action.payload)
    })
    builder.addCase(deletePack.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Toggle pack availability
    builder.addCase(togglePackAvailability.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(togglePackAvailability.fulfilled, (state, action) => {
      state.loading = false
      const pack = packDtoToPack(action.payload)
      const index = state.items.findIndex((p) => p.id === pack.id)
      if (index !== -1) {
        state.items[index] = pack
      }
    })
    builder.addCase(togglePackAvailability.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Add product to pack
    builder.addCase(addProductToPack.fulfilled, (state, action) => {
      const pack = packDtoToPack(action.payload)
      const index = state.items.findIndex((p) => p.id === pack.id)
      if (index !== -1) {
        state.items[index] = pack
      }
    })

    // Remove product from pack
    builder.addCase(removeProductFromPack.fulfilled, (state, action) => {
      const pack = packDtoToPack(action.payload)
      const index = state.items.findIndex((p) => p.id === pack.id)
      if (index !== -1) {
        state.items[index] = pack
      }
    })

    // Search packs
    builder.addCase(searchPacks.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(searchPacks.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.map(packDtoToPack)
    })
    builder.addCase(searchPacks.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })

    // Fetch top selling packs
    builder.addCase(fetchTopSellingPacks.fulfilled, (state, action) => {
      state.topSelling = action.payload
    })
  },
})

export const { setCurrentPack, clearError } = packsSlice.actions
export default packsSlice.reducer
