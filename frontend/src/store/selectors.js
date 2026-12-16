// Селекторы читают Redux-состояние и формируют отфильтрованные или сокращённые данные.
import { createSelector } from '@reduxjs/toolkit'

// Базовый селектор достаёт нужную часть глобального state и ничего в него не изменяет.
export const selectItems = (state) => state.items.items

export const selectItemsMode = (state) => state.items.mode

export const selectItemsStatus = (state) => state.items.status

export const selectItemsError = (state) => state.items.error

export const selectItemsActionError = (state) => state.items.actionError

// Эти селекторы читают флаги async-thunk из itemsSlice для привязки к кнопкам UI.
export const selectIsCreating = (state) => state.items.isCreating

export const selectIsUpdating = (state) => state.items.isUpdating

export const selectDeletingId = (state) => state.items.deletingId

export const selectProducts = (state) => state.products.items

export const selectProductsStatus = (state) => state.products.status

export const selectProductsError = (state) => state.products.error

// createSelector мемоизирует результат: пересчёт происходит только при изменении входных данных.
export const selectSelectedItem = createSelector(
  [selectItems, (_state, id) => id],
  (items, id) => items.find((item) => item.id === id) ?? null,
)

export const selectProductOptions = createSelector(
  [selectProducts],
  (products) => products.map((product) => ({
    value: String(product.id),
    label: `${product.name}${product.brand ? ` (${product.brand})` : ''} — ${product.fridgeName}`,
  })),
)

function distinctOptions(products, key, allLabel) {
  const names = []
  for (const product of products) {
    if (product[key] && !names.includes(product[key])) {
      names.push(product[key])
    }
  }
  names.sort((a, b) => a.localeCompare(b, 'ru'))
  return [
    { value: '', label: allLabel },
    ...names.map((name) => ({ value: name, label: name })),
  ]
}

export const selectFridgeOptions = createSelector(
  [selectProducts],
  (products) => distinctOptions(products, 'fridgeName', 'Все холодильники'),
)

export const selectCategoryOptions = createSelector(
  [selectProducts],
  (products) => distinctOptions(products, 'categoryName', 'Все категории'),
)

// Селектор собирает текстовый поиск, холодильник и категорию в один фильтр для страницы.
export const selectFilteredProducts = createSelector(
  [
    selectProducts,
    (_state, query) => query.trim().toLowerCase(),
    (_state, _query, fridgeName) => fridgeName,
    (_state, _query, _fridgeName, categoryName) => categoryName,
  ],
  (products, query, fridgeName, categoryName) => products.filter((product) => {
    if (fridgeName && product.fridgeName !== fridgeName) {
      return false
    }
    if (categoryName && product.categoryName !== categoryName) {
      return false
    }
    if (!query) {
      return true
    }
    const text = `${product.name} ${product.brand || ''}`.toLowerCase()
    return text.includes(query)
  }),
)

export const selectIsLoading = createSelector(
  [selectItemsStatus, selectProductsStatus],
  (itemsStatus, productsStatus) => itemsStatus === 'loading' || productsStatus === 'loading',
)
