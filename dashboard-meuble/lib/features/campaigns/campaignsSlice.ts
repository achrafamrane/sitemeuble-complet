import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface Campaign {
  id: string
  name: string
  startDate: string
  endDate: string
  active: boolean
}

interface CampaignsState {
  items: Campaign[]
}

const mockCampaigns: Campaign[] = [
  {
    id: "1",
    name: "Soldes d'Été 2025",
    startDate: "2025-07-01",
    endDate: "2025-08-31",
    active: false,
  },
  {
    id: "2",
    name: "Rentrée Scolaire",
    startDate: "2025-09-01",
    endDate: "2025-09-30",
    active: true,
  },
]

const initialState: CampaignsState = {
  items: mockCampaigns,
}

const campaignsSlice = createSlice({
  name: "campaigns",
  initialState,
  reducers: {
    addCampaign: (state, action: PayloadAction<Omit<Campaign, "id">>) => {
      const newId = state.items.length > 0 
        ? (Math.max(...state.items.map(c => parseInt(c.id) || 0)) + 1).toString()
        : "1"
      const newCampaign: Campaign = {
        ...action.payload,
        id: newId,
      }
      state.items.push(newCampaign)
    },
    updateCampaign: (state, action: PayloadAction<Campaign>) => {
      const index = state.items.findIndex((c) => c.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = action.payload
      }
    },
    deleteCampaign: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((c) => c.id !== action.payload)
    },
  },
})

export const { addCampaign, updateCampaign, deleteCampaign } = campaignsSlice.actions
export default campaignsSlice.reducer
