import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit"
import * as usersApi from '@/lib/api/users'
import { ApiError } from '@/lib/api/config'

// Async thunks
export const fetchAllUsers = createAsyncThunk(
  'users/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await usersApi.getAllUsers()
      return response
    } catch (error) {
      if (error instanceof ApiError) {
        return rejectWithValue(error.message)
      }
      return rejectWithValue('Failed to fetch users')
    }
  }
)

export const searchUsersPaginated = createAsyncThunk(
  'users/searchPaginated',
  async (params: usersApi.SearchUsersParams, { rejectWithValue }) => {
    try {
      const response = await usersApi.searchUsersPaginated(params)
      return response
    } catch (error) {
      if (error instanceof ApiError) {
        return rejectWithValue(error.message)
      }
      return rejectWithValue('Failed to search users')
    }
  }
)

export const fetchUsersPaginated = createAsyncThunk(
  'users/fetchPaginated',
  async (params: usersApi.UsersQueryParams = {}, { rejectWithValue }) => {
    try {
      const response = await usersApi.getAllUsersPaginated(params)
      return response
    } catch (error) {
      if (error instanceof ApiError) {
        return rejectWithValue(error.message)
      }
      return rejectWithValue('Failed to fetch users')
    }
  }
)

export const createUser = createAsyncThunk(
  'users/create',
  async (userData: usersApi.User, { rejectWithValue }) => {
    try {
      const response = await usersApi.createUser(userData)
      return response
    } catch (error) {
      if (error instanceof ApiError) {
        return rejectWithValue(error.message)
      }
      return rejectWithValue('Failed to create user')
    }
  }
)

export const updateUser = createAsyncThunk(
  'users/update',
  async ({ id, userData }: { id: number; userData: usersApi.User }, { rejectWithValue }) => {
    try {
      const response = await usersApi.updateUser(id, userData)
      return response
    } catch (error) {
      if (error instanceof ApiError) {
        return rejectWithValue(error.message)
      }
      return rejectWithValue('Failed to update user')
    }
  }
)

export const deleteUser = createAsyncThunk(
  'users/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await usersApi.deleteUser(id)
      return id
    } catch (error) {
      if (error instanceof ApiError) {
        return rejectWithValue(error.message)
      }
      return rejectWithValue('Failed to delete user')
    }
  }
)

interface UsersState {
  items: usersApi.User[]
  loading: boolean
  error: string | null
  currentPage: number
  totalPages: number
  totalElements: number
  pageSize: number
}

const initialState: UsersState = {
  items: [],
  loading: false,
  error: null,
  currentPage: 0,
  totalPages: 0,
  totalElements: 0,
  pageSize: 10
}

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    setCurrentPage(state, action: PayloadAction<number>) {
      state.currentPage = action.payload
    },
    setPageSize(state, action: PayloadAction<number>) {
      state.pageSize = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch all users
      .addCase(fetchAllUsers.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchAllUsers.fulfilled, (state, action: PayloadAction<usersApi.User[]>) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      // Fetch users with pagination
      .addCase(fetchUsersPaginated.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchUsersPaginated.fulfilled, (state, action: PayloadAction<usersApi.UsersPageResponse>) => {
        state.loading = false
        state.items = action.payload.content
        state.currentPage = action.payload.number
        state.totalPages = action.payload.totalPages
        state.totalElements = action.payload.totalElements
        state.pageSize = action.payload.size
      })
      .addCase(fetchUsersPaginated.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      // Search users with pagination
      .addCase(searchUsersPaginated.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(searchUsersPaginated.fulfilled, (state, action: PayloadAction<usersApi.UsersPageResponse>) => {
        state.loading = false
        state.items = action.payload.content
        state.currentPage = action.payload.number
        state.totalPages = action.payload.totalPages
        state.totalElements = action.payload.totalElements
        state.pageSize = action.payload.size
      })
      .addCase(searchUsersPaginated.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      // Create user
      .addCase(createUser.fulfilled, (state, action: PayloadAction<usersApi.User>) => {
        state.items.push(action.payload)
        state.totalElements += 1
      })
      .addCase(createUser.rejected, (state, action) => {
        state.error = action.payload as string
      })
      // Update user
      .addCase(updateUser.fulfilled, (state, action: PayloadAction<usersApi.User>) => {
        const index = state.items.findIndex(user => user.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.error = action.payload as string
      })
      // Delete user
      .addCase(deleteUser.fulfilled, (state, action: PayloadAction<number>) => {
        state.items = state.items.filter(user => user.id !== action.payload)
        state.totalElements -= 1
        // If we deleted the last item on a page and it wasn't the first page, go to previous page
        if (state.items.length === 0 && state.currentPage > 0) {
          state.currentPage -= 1
        }
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.error = action.payload as string
      })
  },
})

export const { setCurrentPage, setPageSize } = usersSlice.actions
export default usersSlice.reducer