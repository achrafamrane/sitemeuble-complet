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

export const fetchPacks = createAsyncThunk("packs/fetchPacks", async () => {
  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 900))
  return mockPacks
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
