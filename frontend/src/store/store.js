// Центр состояния Redux: здесь объединяются срезы содержимого и продуктов.
import { configureStore } from '@reduxjs/toolkit'
import itemsReducer from './itemsSlice'
import productsReducer from './productsSlice'

export const store = configureStore({
  reducer: {
    items: itemsReducer,
    products: productsReducer,
  },
})
