// Все защищённые запросы к backend проходят через request и добавляют JWT-токен.
import { getToken, logout, setNotice } from './auth'
import { readError } from './http'

// Общий HTTP-слой: формирует заголовки, вызывает backend и нормализует ошибки для Redux/UI.
async function request(path, options = {}) {
  const headers = {}
  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  if (options.body) {
    headers['Content-Type'] = 'application/json'
  }

  let response
  try {
    response = await fetch(path, { ...options, headers })
  } catch {
    throw new Error('Нет связи с сервером')
  }

  // 401 означает, что JWT отсутствует, истёк или перестал быть действительным.
  if (response.status === 401) {
    logout()
    setNotice('Сессия истекла, войдите снова')
    window.location.assign('/login')
    throw new Error('Требуется вход')
  }
  if (!response.ok) {
    throw new Error(await readError(response, 'Ошибка запроса'))
  }
  return response.status === 204 ? null : response.json()
}

const ITEMS_PATHS = {
  all: '/api/items',
  expiring: '/api/items/expiring',
  expired: '/api/items/expired',
}

export function fetchItems(mode = 'all') {
  return request(ITEMS_PATHS[mode] ?? ITEMS_PATHS.all)
}

export function createItem(body) {
  return request('/api/items', { method: 'POST', body: JSON.stringify(body) })
}

export function updateItem(id, body) {
  return request(`/api/items/${id}`, { method: 'PUT', body: JSON.stringify(body) })
}

export function deleteItem(id) {
  return request(`/api/items/${id}`, { method: 'DELETE' })
}

export function fetchProducts() {
  return request('/api/products')
}
