// Защита маршрутов: перенаправляет авторизованного или гостевого пользователя.
import { Navigate, Outlet } from 'react-router-dom'
import { isLoggedIn } from '../auth'

// Гостевые маршруты недоступны пользователю с сохранённым JWT.
export function GuestRoute() {
  if (isLoggedIn()) {
    return <Navigate to="/items" replace />
  }
  return <Outlet />
}

// Проверка выполняется на клиенте для навигации; backend всё равно проверяет JWT на каждом запросе.
export function PrivateRoute() {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

export function HomeRedirect() {
  return <Navigate to={isLoggedIn() ? '/items' : '/login'} replace />
}
