import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"

export interface Pack {
  id: string
  name: string
  description: string
  image: string
  products: string[]
  originalPrice: number
  packPrice: number
  savings: number
  features: string[]
  category: string
  isAvailable: boolean
  validUntil?: string
  deliveryCompany?: string
}

interface PacksState {
  items: Pack[]
  loading: boolean
  error: string | null
}

const initialState: PacksState = {
  items: [],
  loading: false,
  error: null,
}

// Mock data for packs
const mockPacks: Pack[] = [
  {
    id: "1",
    name: "Pack Salon Complet",
    description: "Ensemble complet pour votre salon : canapé 3 places, table basse et meuble TV",
    image: "/placeholder.svg?height=300&width=600&text=Pack+Salon",
    products: ["1", "3", "4"],
    originalPrice: 199000,
    packPrice: 159000,
    savings: 40000,
    features: [
      "Canapé 3 places en tissu",
      "Table basse en verre trempé",
      "Meuble TV avec rangements",
      "common.deliveryAndAssemblyIncluded",
    ],
    category: "salon",
    isAvailable: true,
    validUntil: "2024-08-31",
  },
  {
    id: "2",
    name: "Pack Chambre Parentale",
    description: "Tout le nécessaire pour une chambre moderne : lit, armoire et tables de chevet",
    image: "/placeholder.svg?height=300&width=600&text=Pack+Chambre",
    products: ["2"],
    originalPrice: 145000,
    packPrice: 115000,
    savings: 30000,
    features: ["Lit 160x200 avec tête de lit", "Armoire 3 portes", "2 tables de chevet assorties", "Matelas inclus"],
    category: "bedroom",
    isAvailable: true,
  },
  {
    id: "3",
    name: "Pack Bureau Professionnel",
    description: "Espace de travail complet avec bureau, chaise et rangements",
    image: "/placeholder.svg?height=300&width=600&text=Pack+Bureau",
    products: ["6"],
    originalPrice: 89000,
    packPrice: 69000,
    savings: 20000,
    features: ["Bureau d'angle avec tiroirs", "Chaise ergonomique", "Étagère murale", "Lampe de bureau LED"],
    category: "office",
    isAvailable: true,
    validUntil: "2024-07-31",
  },
  {
    id: "4",
    name: "Pack Cuisine Moderne",
    description: "Éléments essentiels pour une cuisine fonctionnelle et moderne",
    image: "/placeholder.svg?height=300&width=600&text=Pack+Cuisine",
    products: [],
    originalPrice: 250000,
    packPrice: 199000,
    savings: 51000,
    features: ["Éléments hauts et bas", "Plan de travail en quartz", "Électroménager intégré", "Installation comprise"],
    category: "kitchen",
    isAvailable: false,
  },
]

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api"

export const fetchPacks = createAsyncThunk("packs/fetchPacks", async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/packs`)
    
    if (!response.ok) {
      throw new Error(`Failed to fetch packs: ${response.status} ${response.statusText}`)
    }
    
    const data = await response.json()
    
    // Debug logging for API response
    console.log('Packs API Response - First pack delivery company:', data[0]?.deliveryCompany)
    console.log('Packs API Response - Sample pack data:', data[0])
    
    if (!Array.isArray(data)) {
      throw new Error('Response is not an array')
    }
    
    // Convert backend data to frontend format
    const frontendPacks: Pack[] = data.map((item: any, index: number) => {
      // Debug logging for mapping
      if (index === 0) {
        console.log('Frontend Mapping - Raw item delivery company:', item.deliveryCompany)
        console.log('Frontend Mapping - Mapped delivery company:', item.deliveryCompany || undefined)
      }
      
      return {
        id: item?.id?.toString() || 'unknown',
        name: item.name || 'Unknown Pack',
        description: item.description || '',
        image: item.image || '',
        products: Array.isArray(item.products) ? item.products.map((p: any) => p.toString()) : [],
        originalPrice: typeof item.originalPrice === 'number' && item.originalPrice >= 0 ? item.originalPrice : 0,
        packPrice: typeof item.packPrice === 'number' && item.packPrice >= 0 ? item.packPrice : 0,
        savings: typeof item.savings === 'number' && item.savings >= 0 ? item.savings : 0,
        features: Array.isArray(item.features) ? item.features : [],
        category: item.category || 'Uncategorized',
        isAvailable: Boolean(item.isAvailable),
        validUntil: item.validUntil || undefined,
        deliveryCompany: item.deliveryCompany || undefined,
      }
    })
    
    return frontendPacks
  } catch (error) {
    console.error('Error fetching packs:', error)
    // Fallback to mock data if API fails
    return mockPacks
  }
})

const packsSlice = createSlice({
  name: "packs",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPacks.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPacks.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchPacks.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch packs"
      })
  },
})

export default packsSlice.reducer
