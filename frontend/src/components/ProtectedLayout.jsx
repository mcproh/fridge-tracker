// Общая оболочка авторизованной части: навигация, имя пользователя и выход.
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { getUser, logout } from '../auth'

export default function ProtectedLayout() {
  const navigate = useNavigate()
  const user = getUser()

  function onLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar position="static" elevation={0}>
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" sx={{ mr: 3, fontWeight: 700 }}>
            Холодильник
          </Typography>
          <Box component="nav" sx={{ display: 'flex', gap: 1, flex: 1 }}>
            <Button component={NavLink} to="/items" color="inherit" sx={{ '&.active': { backgroundColor: 'rgba(255,255,255,.16)' } }}>
              Содержимое
            </Button>
            <Button component={NavLink} to="/products" color="inherit" sx={{ '&.active': { backgroundColor: 'rgba(255,255,255,.16)' } }}>
              Продукты
            </Button>
          </Box>
          {user ? <Typography variant="body2">{user.username}</Typography> : null}
          <Button color="inherit" onClick={onLogout} variant="outlined" size="small">
            Выйти
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Outlet />
      </Container>
    </Box>
  )
}
