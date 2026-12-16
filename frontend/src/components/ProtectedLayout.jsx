// Общая оболочка авторизованной части: навигация, имя пользователя и выход.
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { getUser, logout } from '../auth'

export default function ProtectedLayout() {
  const navigate = useNavigate()
  const user = getUser()

  function onLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="page">
      <header className="header">
        <nav className="nav">
          <NavLink to="/items">Содержимое</NavLink>
          <NavLink to="/products">Продукты</NavLink>
        </nav>
        <div className="user">
          {user ? <span>{user.username}</span> : null}
          <button type="button" onClick={onLogout}>
            Выйти
          </button>
        </div>
      </header>
      <Outlet />
    </div>
  )
}
