import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// Types
export interface Wilaya {
  id: number;
  code: string;
  name: string;
  communes: string[];
}

interface WilayasState {
  wilayas: Wilaya[];
  loading: boolean;
  error: string | null;
}

const initialState: WilayasState = {
  wilayas: [],
  loading: false,
  error: null,
};

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// Debug: Log the API URL
console.log('API_BASE_URL:', API_BASE_URL);
console.log('NEXT_PUBLIC_API_URL env var:', process.env.NEXT_PUBLIC_API_URL);

// Async thunks
export const fetchWilayas = createAsyncThunk(
  'wilayas/fetchWilayas',
  async (_, { rejectWithValue }) => {
    try {
      console.log('Fetching wilayas from:', `${API_BASE_URL}/wilayas`);
      const response = await fetch(`${API_BASE_URL}/wilayas`);
      console.log('Response status:', response.status);
      if (!response.ok) {
        throw new Error(`Failed to fetch wilayas: ${response.status} ${response.statusText}`);
      }
      const data = await response.json();
      console.log('Wilayas data received:', data);
      return data;
    } catch (error) {
      console.error('Error fetching wilayas:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
);

export const fetchWilayasOrderedByName = createAsyncThunk(
  'wilayas/fetchWilayasOrderedByName',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/wilayas/ordered-by-name`);
      if (!response.ok) {
        throw new Error('Failed to fetch wilayas ordered by name');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
);

export const fetchWilayaByCode = createAsyncThunk(
  'wilayas/fetchWilayaByCode',
  async (code: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/wilayas/code/${code}`);
      if (!response.ok) {
        throw new Error('Failed to fetch wilaya by code');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
);

export const fetchCommunesByWilayaCode = createAsyncThunk(
  'wilayas/fetchCommunesByWilayaCode',
  async (code: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/wilayas/${code}/communes`);
      if (!response.ok) {
        throw new Error('Failed to fetch communes by wilaya code');
      }
      const data = await response.json();
      return { code, communes: data };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
);

export const searchWilayasByName = createAsyncThunk(
  'wilayas/searchWilayasByName',
  async (name: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/wilayas/search?name=${encodeURIComponent(name)}`);
      if (!response.ok) {
        throw new Error('Failed to search wilayas by name');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
);

// Slice
const wilayasSlice = createSlice({
  name: 'wilayas',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearWilayas: (state) => {
      state.wilayas = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all wilayas
      .addCase(fetchWilayas.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWilayas.fulfilled, (state, action: PayloadAction<Wilaya[]>) => {
        state.loading = false;
        state.wilayas = action.payload;
        state.error = null;
        console.log('Wilayas loaded successfully:', action.payload.length, 'wilayas');
      })
      .addCase(fetchWilayas.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch wilayas ordered by name
      .addCase(fetchWilayasOrderedByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWilayasOrderedByName.fulfilled, (state, action: PayloadAction<Wilaya[]>) => {
        state.loading = false;
        state.wilayas = action.payload;
        state.error = null;
      })
      .addCase(fetchWilayasOrderedByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch wilaya by code
      .addCase(fetchWilayaByCode.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWilayaByCode.fulfilled, (state, action: PayloadAction<Wilaya>) => {
        state.loading = false;
        // Update or add the wilaya to the list
        const existingIndex = state.wilayas.findIndex(w => w.id === action.payload.id);
        if (existingIndex >= 0) {
          state.wilayas[existingIndex] = action.payload;
        } else {
          state.wilayas.push(action.payload);
        }
        state.error = null;
      })
      .addCase(fetchWilayaByCode.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch communes by wilaya code
      .addCase(fetchCommunesByWilayaCode.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCommunesByWilayaCode.fulfilled, (state, action: PayloadAction<{ code: string; communes: string[] }>) => {
        state.loading = false;
        // Update the communes for the specific wilaya
        const wilayaIndex = state.wilayas.findIndex(w => w.code === action.payload.code);
        if (wilayaIndex >= 0) {
          state.wilayas[wilayaIndex].communes = action.payload.communes;
        }
        state.error = null;
      })
      .addCase(fetchCommunesByWilayaCode.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Search wilayas by name
      .addCase(searchWilayasByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchWilayasByName.fulfilled, (state, action: PayloadAction<Wilaya[]>) => {
        state.loading = false;
        state.wilayas = action.payload;
        state.error = null;
      })
      .addCase(searchWilayasByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearWilayas } = wilayasSlice.actions;

// Selectors
export const selectWilayas = (state: { wilayas: WilayasState }) => state.wilayas.wilayas;
export const selectWilayasLoading = (state: { wilayas: WilayasState }) => state.wilayas.loading;
export const selectWilayasError = (state: { wilayas: WilayasState }) => state.wilayas.error;

// Helper selectors
export const selectWilayaByCode = (state: { wilayas: WilayasState }, code: string) =>
  state.wilayas.wilayas.find(wilaya => wilaya.code === code);

export const selectWilayaByName = (state: { wilayas: WilayasState }, name: string) =>
  state.wilayas.wilayas.find(wilaya => wilaya.name === name);

export const selectCommunesByWilayaCode = (state: { wilayas: WilayasState }, code: string) => {
  const wilaya = state.wilayas.wilayas.find(w => w.code === code);
  return wilaya ? wilaya.communes : [];
};

export default wilayasSlice.reducer;
