import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface Contact {
  id: string
  name: string
  email: string
  message: string
  status: "read" | "unread"
  createdAt: string
}

interface ContactsState {
  items: Contact[]
}

const mockContacts: Contact[] = [
  {
    id: "1",
    name: "Ahmed Benali",
    email: "ahmed@example.com",
    message: "Je souhaite avoir plus d'informations sur le canapé moderne.",
    status: "unread",
    createdAt: "2025-10-08T10:30:00",
  },
  {
    id: "2",
    name: "Fatima Zohra",
    email: "fatima@example.com",
    message: "Quels sont vos délais de livraison pour Oran?",
    status: "read",
    createdAt: "2025-10-07T14:20:00",
  },
]

const initialState: ContactsState = {
  items: mockContacts,
}

const contactsSlice = createSlice({
  name: "contacts",
  initialState,
  reducers: {
    markAsRead: (state, action: PayloadAction<string>) => {
      const contact = state.items.find((c) => c.id === action.payload)
      if (contact) {
        contact.status = "read"
      }
    },
    deleteContact: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((c) => c.id !== action.payload)
    },
  },
})

export const { markAsRead, deleteContact } = contactsSlice.actions
export default contactsSlice.reducer
