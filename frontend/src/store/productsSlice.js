// Состояние справочника продуктов; загрузка выполняется отдельным thunk-ом.
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { fetchProducts as fetchProductsRequest } from '../api'

// createAsyncThunk разбивает асинхронную загрузку на lifecycle-состояния pending/fulfilled/rejected.
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchProductsRequest()
    } catch (error) {
      const message = error instanceof Error && error.message
        ? error.message
        : 'Не удалось загрузить продукты'
      return rejectWithValue(message)
    }
  },
)

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload ?? []
        state.error = null
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Не удалось загрузить продукты'
      })
  },
})

export default productsSlice.reducer
