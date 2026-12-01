import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import type { RootState } from "@/lib/store"
import * as dashboardApi from "@/lib/api/dashboard"

interface DashboardState {
  statistics: dashboardApi.DashboardStatistics | null
  loading: boolean
  error: string | null
  lastFetched: number | null
}

const initialState: DashboardState = {
  statistics: null,
  loading: false,
  error: null,
  lastFetched: null,
}

// Cache duration: 5 minutes for dashboard stats (they change frequently but don't need real-time updates)
const CACHE_DURATION = 5 * 60 * 1000

export const fetchDashboardStatistics = createAsyncThunk<
  dashboardApi.DashboardStatistics,
  boolean | void,
  { state: RootState }
>('dashboard/fetchStatistics',
  async (forceRefresh = false, { getState, rejectWithValue }) => {
    try {
      // Check cache first (unless forcing refresh)
      if (!forceRefresh) {
        const state = getState() as RootState
        const { lastFetched } = state.dashboard
        
        if (lastFetched && Date.now() - lastFetched < CACHE_DURATION && state.dashboard.statistics) {
          // Return cached data
          return state.dashboard.statistics
        }

        // Check localStorage cache
        const cachedData = localStorage.getItem('dashboard_statistics')
        const cacheTimestamp = localStorage.getItem('dashboard_statistics_timestamp')
        
        if (cachedData && cacheTimestamp) {
          const age = Date.now() - parseInt(cacheTimestamp, 10)
          if (age < CACHE_DURATION) {
            try {
              return JSON.parse(cachedData) as dashboardApi.DashboardStatistics
            } catch {
              // Invalid cache, continue to fetch
            }
          }
        }
      }

      // Fetch fresh data
      const statistics = await dashboardApi.getDashboardStatistics()
      
      // Cache in localStorage
      try {
        localStorage.setItem('dashboard_statistics', JSON.stringify(statistics))
        localStorage.setItem('dashboard_statistics_timestamp', Date.now().toString())
      } catch (e) {
        // localStorage might be full, continue anyway
        console.warn('Failed to cache dashboard statistics:', e)
      }
      
      return statistics
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch dashboard statistics')
    }
  }
)

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearDashboardCache: (state) => {
      state.statistics = null
      state.lastFetched = null
      localStorage.removeItem('dashboard_statistics')
      localStorage.removeItem('dashboard_statistics_timestamp')
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStatistics.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchDashboardStatistics.fulfilled, (state, action) => {
        state.loading = false
        state.statistics = action.payload
        state.lastFetched = Date.now()
        state.error = null
      })
      .addCase(fetchDashboardStatistics.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
  },
})

export const { clearDashboardCache } = dashboardSlice.actions
export default dashboardSlice.reducer

