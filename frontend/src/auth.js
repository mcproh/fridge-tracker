// Авторизация и сессионные данные: login/register сохраняют ответ backend в localStorage.
import { readError } from './http'

const SESSION_KEY = 'fridge_session'
const NOTICE_KEY = 'fridge_notice'

// readSession() является границей с localStorage: остальные функции получают готовый объект сессии.
function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
}

export function getToken() {
  return readSession()?.token ?? null
}

export function getUser() {
  const session = readSession()
  return session ? { username: session.username, role: session.role } : null
}

export function isLoggedIn() {
  return Boolean(getToken())
}

export function logout() {
  localStorage.removeItem(SESSION_KEY)
}

export function setNotice(text) {
  sessionStorage.setItem(NOTICE_KEY, text)
}

export function takeNotice() {
  const text = sessionStorage.getItem(NOTICE_KEY)
  sessionStorage.removeItem(NOTICE_KEY)
  return text
}

// Общий протокол входа и регистрации: запрос, обработка ответа, сохранение сессии.
async function authRequest(path, body, fallback) {
  let response
  try {
    response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    return { error: 'Нет связи с сервером' }
  }
  if (!response.ok) {
    if (response.status === 401) {
      return { error: 'Неверный логин или пароль' }
    }
    return { error: await readError(response, fallback) }
  }
  const data = await response.json()
  localStorage.setItem(SESSION_KEY, JSON.stringify(data))
  return { error: '' }
}

// Обе функции возвращают текст ошибки или пустую строку при успехе.
export async function login(username, password) {
  const { error } = await authRequest('/api/auth/login', { username, password }, 'Не удалось войти')
  return error
}

export async function register({ username, password, firstName, lastName }) {
  const { error } = await authRequest(
    '/api/auth/register',
    { username, password, firstName, lastName },
    'Не удалось зарегистрироваться',
  )
  return error
}
