// Таблица адресов приложения и правила доступа для гостевых и авторизованных страниц.
import { createBrowserRouter } from 'react-router-dom'
import { GuestRoute, HomeRedirect, PrivateRoute } from './components/AuthGate'
import ProtectedLayout from './components/ProtectedLayout'
import ItemsPage from './pages/ItemsPage'
import Login from './pages/Login'
import ProductsPage from './pages/ProductsPage'
import Register from './pages/Register'

// Маршруты вложены друг в друга: Outlet вставляет дочернюю страницу в родительский layout.
export const router = createBrowserRouter([
  { path: '/', element: <HomeRedirect /> },
  {
    element: <GuestRoute />,
    children: [
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
    ],
  },
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <ProtectedLayout />,
        children: [
          { path: '/items', element: <ItemsPage /> },
          { path: '/products', element: <ProductsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <HomeRedirect /> },
])
