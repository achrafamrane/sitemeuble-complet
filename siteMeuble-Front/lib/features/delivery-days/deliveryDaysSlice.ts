import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface DeliveryDay {
  id: string
  weekday: string
  active: boolean
  note: string
}

interface DeliveryDaysState {
  items: DeliveryDay[]
}

const mockDeliveryDays: DeliveryDay[] = [
  { id: "1", weekday: "Lundi", active: true, note: "Livraisons normales" },
  { id: "2", weekday: "Mardi", active: true, note: "Livraisons normales" },
  { id: "3", weekday: "Mercredi", active: true, note: "Livraisons normales" },
  { id: "4", weekday: "Jeudi", active: true, note: "Livraisons normales" },
  { id: "5", weekday: "Vendredi", active: false, note: "Jour férié" },
  { id: "6", weekday: "Samedi", active: true, note: "Livraisons limitées" },
  { id: "7", weekday: "Dimanche", active: false, note: "Fermé" },
]

const initialState: DeliveryDaysState = {
  items: mockDeliveryDays,
}

const deliveryDaysSlice = createSlice({
  name: "deliveryDays",
  initialState,
  reducers: {
    toggleDay: (state, action: PayloadAction<string>) => {
      const day = state.items.find((d) => d.id === action.payload)
      if (day) {
        day.active = !day.active
      }
    },
    updateDayNote: (state, action: PayloadAction<{ id: string; note: string }>) => {
      const day = state.items.find((d) => d.id === action.payload.id)
      if (day) {
        day.note = action.payload.note
      }
    },
  },
})

export const { toggleDay, updateDayNote } = deliveryDaysSlice.actions
export default deliveryDaysSlice.reducer
