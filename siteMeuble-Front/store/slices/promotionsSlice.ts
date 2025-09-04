import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"

export interface Promotion {
  id: string
  title: string
  description: string
  image: string
  type: "percentage" | "fixed" | "shipping"
  discount: number
  code?: string
  validUntil: string
  validFrom: string
  isActive: boolean
  applicableCategories: string[]
  minOrderAmount?: number
}

interface PromotionsState {
  items: Promotion[]
  loading: boolean
  error: string | null
}

const initialState: PromotionsState = {
  items: [],
  loading: false,
  error: null,
}

// Mock data for promotions
const mockPromotions: Promotion[] = [
  {
    id: "1",
    title: "Soldes d'été - 30% de réduction",
    description: "Profitez de 30% de réduction sur tous les canapés et fauteuils",
    image: "/placeholder.svg?height=300&width=400&text=Soldes+été",
    type: "percentage",
    discount: 30,
    code: "SUMMER30",
    validUntil: "2024-08-31",
    validFrom: "2024-06-01",
    isActive: true,
    applicableCategories: ["sofas"],
    minOrderAmount: 50000,
  },
  {
    id: "2",
    title: "Livraison gratuite",
    description: "Livraison gratuite pour toute commande supérieure à 100 000 DA",
    image: "/placeholder.svg?height=300&width=400&text=Livraison+gratuite",
    type: "shipping",
    discount: 0,
    validUntil: "2024-12-31",
    validFrom: "2024-01-01",
    isActive: true,
    applicableCategories: [],
    minOrderAmount: 100000,
  },
  {
    id: "3",
    title: "Offre spéciale chambres",
    description: "15% de réduction sur tous les meubles de chambre à coucher",
    image: "/placeholder.svg?height=300&width=400&text=Offre+chambre",
    type: "percentage",
    discount: 15,
    code: "BEDROOM15",
    validUntil: "2024-07-15",
    validFrom: "2024-06-15",
    isActive: true,
    applicableCategories: ["bedroom", "wardrobes"],
    minOrderAmount: 30000,
  },
  {
    id: "4",
    title: "Pack cuisine -20%",
    description: "20% de réduction sur tous les éléments de cuisine",
    image: "/placeholder.svg?height=300&width=400&text=Pack+cuisine",
    type: "percentage",
    discount: 20,
    code: "KITCHEN20",
    validUntil: "2024-06-30",
    validFrom: "2024-05-01",
    isActive: false,
    applicableCategories: ["kitchenElements"],
    minOrderAmount: 40000,
  },
]

export const fetchPromotions = createAsyncThunk("promotions/fetchPromotions", async () => {
  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 800))
  return mockPromotions
})

const promotionsSlice = createSlice({
  name: "promotions",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPromotions.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPromotions.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchPromotions.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch promotions"
      })
  },
})

export default promotionsSlice.reducer
