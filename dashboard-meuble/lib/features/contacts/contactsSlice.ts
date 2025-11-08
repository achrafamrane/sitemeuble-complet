import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import * as contactsApi from "@/lib/api/contacts"
import type { ContactDTO, ContactStatus } from "@/lib/api/contacts"

export interface Contact {
  id: number
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
  status: ContactStatus
  createdAt: string
  updatedAt?: string
}

interface ContactsState {
  items: Contact[]
  statistics: {
    total: number
    unread: number
    read: number
    replied: number
    archived: number
  } | null
  loading: boolean
  error: string | null
  pagination: {
    page: number
    size: number
    totalElements: number
    totalPages: number
  } | null
}

const initialState: ContactsState = {
  items: [],
  statistics: null,
  loading: false,
  error: null,
  pagination: null,
}

// Async Thunks
export const fetchContacts = createAsyncThunk(
  'contacts/fetchAll',
  async (
    params: { page?: number; size?: number; search?: string; status?: ContactStatus } = {},
    { rejectWithValue }
  ) => {
    try {
      const { page = 0, size = 10, search, status } = params
      const response = await contactsApi.getAllContacts(page, size, search, status)
      return response
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch contacts')
    }
  }
)

export const fetchContactsNoPagination = createAsyncThunk(
  'contacts/fetchAllNoPagination',
  async (_, { rejectWithValue }) => {
    try {
      const contacts = await contactsApi.getAllContactsNoPagination()
      return contacts
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch contacts')
    }
  }
)

export const fetchContactById = createAsyncThunk(
  'contacts/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const contact = await contactsApi.getContactById(id)
      return contact
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch contact')
    }
  }
)

export const fetchContactStatistics = createAsyncThunk(
  'contacts/fetchStatistics',
  async (_, { rejectWithValue }) => {
    try {
      const statistics = await contactsApi.getContactStatistics()
      return statistics
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch statistics')
    }
  }
)

export const markAsRead = createAsyncThunk(
  'contacts/markAsRead',
  async (id: number, { rejectWithValue }) => {
    try {
      const contact = await contactsApi.markContactAsRead(id)
      return contact
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to mark contact as read')
    }
  }
)

export const markAsReplied = createAsyncThunk(
  'contacts/markAsReplied',
  async (id: number, { rejectWithValue }) => {
    try {
      const contact = await contactsApi.markContactAsReplied(id)
      return contact
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to mark contact as replied')
    }
  }
)

export const archiveContact = createAsyncThunk(
  'contacts/archive',
  async (id: number, { rejectWithValue }) => {
    try {
      const contact = await contactsApi.archiveContact(id)
      return contact
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to archive contact')
    }
  }
)

export const deleteContact = createAsyncThunk(
  'contacts/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await contactsApi.deleteContact(id)
      return id
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete contact')
    }
  }
)

export const createContact = createAsyncThunk(
  'contacts/create',
  async (contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>, { rejectWithValue }) => {
    try {
      const newContact = await contactsApi.createContact(contact)
      return newContact
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create contact')
    }
  }
)

// Slice
const contactsSlice = createSlice({
  name: 'contacts',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch contacts with pagination
      .addCase(fetchContacts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchContacts.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.content
        state.pagination = {
          page: action.payload.number,
          size: action.payload.size,
          totalElements: action.payload.totalElements,
          totalPages: action.payload.totalPages,
        }
      })
      .addCase(fetchContacts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Fetch contacts without pagination
      .addCase(fetchContactsNoPagination.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchContactsNoPagination.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
        state.pagination = null
      })
      .addCase(fetchContactsNoPagination.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Fetch contact by ID
      .addCase(fetchContactById.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchContactById.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        } else {
          state.items.push(action.payload)
        }
      })
      .addCase(fetchContactById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Fetch statistics
      .addCase(fetchContactStatistics.pending, (state) => {
        // Don't set loading to true for statistics to avoid blocking UI
      })
      .addCase(fetchContactStatistics.fulfilled, (state, action) => {
        state.statistics = action.payload
      })
      .addCase(fetchContactStatistics.rejected, (state, action) => {
        // Don't set error for statistics
      })
      
      // Mark as read
      .addCase(markAsRead.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(markAsRead.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
        // Update statistics if available
        if (state.statistics) {
          if (action.payload.status === 'READ') {
            state.statistics.unread = Math.max(0, state.statistics.unread - 1)
            state.statistics.read = state.statistics.read + 1
          }
        }
      })
      .addCase(markAsRead.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Mark as replied
      .addCase(markAsReplied.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(markAsReplied.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
        // Update statistics if available
        if (state.statistics) {
          if (action.payload.status === 'REPLIED') {
            state.statistics.read = Math.max(0, state.statistics.read - 1)
            state.statistics.replied = state.statistics.replied + 1
          }
        }
      })
      .addCase(markAsReplied.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Archive contact
      .addCase(archiveContact.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(archiveContact.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
        // Update statistics if available
        if (state.statistics) {
          state.statistics.archived = state.statistics.archived + 1
          // Decrease the appropriate status count
          const oldContact = state.items.find(item => item.id === action.payload.id)
          if (oldContact) {
            if (oldContact.status === 'READ') {
              state.statistics.read = Math.max(0, state.statistics.read - 1)
            } else if (oldContact.status === 'REPLIED') {
              state.statistics.replied = Math.max(0, state.statistics.replied - 1)
            } else if (oldContact.status === 'UNREAD') {
              state.statistics.unread = Math.max(0, state.statistics.unread - 1)
            }
          }
        }
      })
      .addCase(archiveContact.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Delete contact
      .addCase(deleteContact.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteContact.fulfilled, (state, action) => {
        state.loading = false
        const deletedContact = state.items.find(item => item.id === action.payload)
        state.items = state.items.filter(item => item.id !== action.payload)
        // Update statistics if available
        if (state.statistics && deletedContact) {
          state.statistics.total = Math.max(0, state.statistics.total - 1)
          if (deletedContact.status === 'UNREAD') {
            state.statistics.unread = Math.max(0, state.statistics.unread - 1)
          } else if (deletedContact.status === 'READ') {
            state.statistics.read = Math.max(0, state.statistics.read - 1)
          } else if (deletedContact.status === 'REPLIED') {
            state.statistics.replied = Math.max(0, state.statistics.replied - 1)
          } else if (deletedContact.status === 'ARCHIVED') {
            state.statistics.archived = Math.max(0, state.statistics.archived - 1)
          }
        }
      })
      .addCase(deleteContact.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      
      // Create contact
      .addCase(createContact.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createContact.fulfilled, (state, action) => {
        state.loading = false
        state.items.unshift(action.payload) // Add to beginning
        // Update statistics if available
        if (state.statistics) {
          state.statistics.total = state.statistics.total + 1
          if (action.payload.status === 'UNREAD') {
            state.statistics.unread = state.statistics.unread + 1
          }
        }
      })
      .addCase(createContact.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
  },
})

export const { clearError } = contactsSlice.actions
export default contactsSlice.reducer
