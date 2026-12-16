// Защита маршрутов: перенаправляет авторизованного или гостевого пользователя.
import { Navigate, Outlet } from 'react-router-dom'
import { isLoggedIn } from '../auth'

export function GuestRoute() {
  if (isLoggedIn()) {
    return <Navigate to="/items" replace />
  }
  return <Outlet />
}

export function PrivateRoute() {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

export function HomeRedirect() {
  return <Navigate to={isLoggedIn() ? '/items' : '/login'} replace />
}
