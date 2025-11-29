import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as wilayasApi from "@/lib/api/wilayas"

export interface Wilaya {
    id: number
    code: string
    name: string
    communes: string[]
    region: string
}

interface WilayasState {
    items: Wilaya[]
    loading: boolean
    error: string | null
    currentWilaya: Wilaya | null
    regions: string[]
}

const initialState: WilayasState = {
    items: [],
    loading: false,
    error: null,
    currentWilaya: null,
    regions: [],
}

// Async Thunks
export const fetchWilayas = createAsyncThunk(
    'wilayas/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const wilayas = await wilayasApi.getAllWilayas()
            return wilayas as Wilaya[]
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch wilayas')
        }
    }
)

export const fetchRegions = createAsyncThunk(
    'wilayas/fetchRegions',
    async (_, { rejectWithValue }) => {
        try {
            const regions = await wilayasApi.getAllRegions()
            return regions
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch regions')
        }
    }
)

export const createWilaya = createAsyncThunk(
    'wilayas/create',
    async (wilaya: Omit<Wilaya, 'id'>, { rejectWithValue }) => {
        try {
            const newWilaya = await wilayasApi.createWilaya(wilaya)
            return newWilaya as Wilaya
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to create wilaya')
        }
    }
)

export const updateWilaya = createAsyncThunk(
    'wilayas/update',
    async ({ id, wilaya }: { id: number; wilaya: Omit<Wilaya, 'id'> }, { rejectWithValue }) => {
        try {
            const updatedWilaya = await wilayasApi.updateWilaya(id, wilaya)
            return updatedWilaya as Wilaya
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to update wilaya')
        }
    }
)

export const deleteWilaya = createAsyncThunk(
    'wilayas/delete',
    async (id: number, { rejectWithValue }) => {
        try {
            await wilayasApi.deleteWilaya(id)
            return id
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to delete wilaya')
        }
    }
)

export const searchWilayas = createAsyncThunk(
    'wilayas/search',
    async (query: string, { rejectWithValue }) => {
        try {
            const wilayas = await wilayasApi.searchWilayas(query)
            return wilayas as Wilaya[]
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to search wilayas')
        }
    }
)

const wilayasSlice = createSlice({
    name: "wilayas",
    initialState,
    reducers: {
        setCurrentWilaya: (state, action: PayloadAction<Wilaya | null>) => {
            state.currentWilaya = action.payload
        },
        clearError: (state) => {
            state.error = null
        },
    },
    extraReducers: (builder) => {
        // Fetch all wilayas
        builder.addCase(fetchWilayas.pending, (state) => {
            state.loading = true
            state.error = null
        })
        builder.addCase(fetchWilayas.fulfilled, (state, action) => {
            state.loading = false
            state.items = action.payload
        })
        builder.addCase(fetchWilayas.rejected, (state, action) => {
            state.loading = false
            state.error = action.payload as string
        })

        // Fetch regions
        builder.addCase(fetchRegions.fulfilled, (state, action) => {
            state.regions = action.payload
        })

        // Create wilaya
        builder.addCase(createWilaya.pending, (state) => {
            state.loading = true
            state.error = null
        })
        builder.addCase(createWilaya.fulfilled, (state, action) => {
            state.loading = false
            state.items.push(action.payload)
        })
        builder.addCase(createWilaya.rejected, (state, action) => {
            state.loading = false
            state.error = action.payload as string
        })

        // Update wilaya
        builder.addCase(updateWilaya.pending, (state) => {
            state.loading = true
            state.error = null
        })
        builder.addCase(updateWilaya.fulfilled, (state, action) => {
            state.loading = false
            const index = state.items.findIndex((w) => w.id === action.payload.id)
            if (index !== -1) {
                state.items[index] = action.payload
            }
        })
        builder.addCase(updateWilaya.rejected, (state, action) => {
            state.loading = false
            state.error = action.payload as string
        })

        // Delete wilaya
        builder.addCase(deleteWilaya.pending, (state) => {
            state.loading = true
            state.error = null
        })
        builder.addCase(deleteWilaya.fulfilled, (state, action) => {
            state.loading = false
            state.items = state.items.filter((w) => w.id !== action.payload)
        })
        builder.addCase(deleteWilaya.rejected, (state, action) => {
            state.loading = false
            state.error = action.payload as string
        })

        // Search wilayas
        builder.addCase(searchWilayas.pending, (state) => {
            state.loading = true
            state.error = null
        })
        builder.addCase(searchWilayas.fulfilled, (state, action) => {
            state.loading = false
            state.items = action.payload
        })
        builder.addCase(searchWilayas.rejected, (state, action) => {
            state.loading = false
            state.error = action.payload as string
        })
    },
})

export const { setCurrentWilaya, clearError } = wilayasSlice.actions
export default wilayasSlice.reducer
