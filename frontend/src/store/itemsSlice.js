// Состояние записей холодильника и асинхронные операции CRUD.
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createItem as createItemRequest,
  deleteItem as deleteItemRequest,
  fetchItems as fetchItemsRequest,
  updateItem as updateItemRequest,
} from '../api'

function errorText(error, fallback) {
  return error instanceof Error && error.message ? error.message : fallback
}

// Thunk представляет асинхронную команду. Он вызывает API и переводит Promise в pending/fulfilled/rejected.
// mode: 'all' | 'expiring' | 'expired'
export const fetchItems = createAsyncThunk(
  'items/fetchItems',
  async (mode = 'all', { rejectWithValue }) => {
    try {
      return await fetchItemsRequest(mode)
    } catch (error) {
      return rejectWithValue(errorText(error, 'Не удалось загрузить содержимое'))
    }
  },
)

export const createItem = createAsyncThunk(
  'items/createItem',
  async (body, { rejectWithValue }) => {
    try {
      return await createItemRequest(body)
    } catch (error) {
      return rejectWithValue(errorText(error, 'Не удалось добавить запись'))
    }
  },
)

export const updateItem = createAsyncThunk(
  'items/updateItem',
  async ({ id, body }, { rejectWithValue }) => {
    try {
      return await updateItemRequest(id, body)
    } catch (error) {
      return rejectWithValue(errorText(error, 'Не удалось обновить запись'))
    }
  },
)

export const deleteItem = createAsyncThunk(
  'items/deleteItem',
  async (id, { rejectWithValue }) => {
    try {
      await deleteItemRequest(id)
      return id
    } catch (error) {
      return rejectWithValue(errorText(error, 'Не удалось удалить запись'))
    }
  },
)

const itemsSlice = createSlice({
  name: 'items',
  initialState: {
    items: [],
    mode: 'all',
    status: 'idle',
    error: null,
    actionError: null,
    // Отдельные флаги привязывают pending/fulfilled/rejected к конкретным CRUD-кнопкам.
    isCreating: false,
    isUpdating: false,
    deletingId: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // pending показывает начало запроса и запоминает выбранный режим фильтрации.
      .addCase(fetchItems.pending, (state, action) => {
        // Любая загрузка содержимого показывает общий спиннер страницы.
        state.status = 'loading'
        state.mode = action.meta.arg ?? 'all'
        state.error = null
      })
      // fulfilled получает уже готовый массив DTO от backend и заменяет им список.
      .addCase(fetchItems.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload ?? []
        state.error = null
      })
      .addCase(fetchItems.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Не удалось загрузить содержимое'
      })
      // pending create/update/delete разблокирует связь страницы с состоянием асинхронного action.
      .addCase(createItem.pending, (state) => {
        state.isCreating = true
        state.actionError = null
      })
      // fulfilled и rejected обязательно снимают флаг загрузки для текущей операции.
      .addCase(createItem.fulfilled, (state) => {
        state.isCreating = false
        state.actionError = null
      })
      .addCase(createItem.rejected, (state, action) => {
        state.isCreating = false
        state.actionError = action.payload
      })
      .addCase(updateItem.pending, (state) => {
        state.isUpdating = true
        state.actionError = null
      })
      .addCase(updateItem.fulfilled, (state) => {
        state.isUpdating = false
        state.actionError = null
      })
      .addCase(updateItem.rejected, (state, action) => {
        state.isUpdating = false
        state.actionError = action.payload
      })
      .addCase(deleteItem.pending, (state, action) => {
        state.actionError = null
        state.deletingId = action.meta.arg
      })
      // После DELETE состояние обновляется локально: удалённую запись убираем из массива.
      // DELETE обновляет store локально: после успеха удалённая строка исчезает из массива.
      .addCase(deleteItem.fulfilled, (state, action) => {
        state.actionError = null
        state.deletingId = null
        state.items = state.items.filter((item) => item.id !== action.payload)
      })
      .addCase(deleteItem.rejected, (state, action) => {
        state.actionError = action.payload
        state.deletingId = null
      })
  },
})

export default itemsSlice.reducer
