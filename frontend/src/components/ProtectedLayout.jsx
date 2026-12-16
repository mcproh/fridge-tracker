// Общая оболочка авторизованной части: навигация, имя пользователя и выход.
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import AcUnitRoundedIcon from '@mui/icons-material/AcUnitRounded'
import KitchenRoundedIcon from '@mui/icons-material/KitchenRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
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
      <AppBar
        position="static"
        elevation={0}
        sx={{
          background: 'linear-gradient(100deg, #153f54 0%, #1976a3 58%, #64b5cf 100%)',
          borderBottom: '1px solid rgba(255,255,255,.25)',
        }}
      >
        <Toolbar sx={{ gap: 2, minHeight: { xs: 72, sm: 64 } }}>
          <KitchenRoundedIcon sx={{ fontSize: 31, opacity: .95 }} />
          <Typography variant="h6" sx={{ mr: 3, fontWeight: 800, letterSpacing: '.5px' }}>
            Мой холодильник
          </Typography>
          <Box component="nav" sx={{ display: 'flex', gap: 1, flex: 1 }}>
            <Button
              component={NavLink}
              to="/items"
              color="inherit"
              startIcon={<Inventory2RoundedIcon />}
              sx={{ borderRadius: 2, '&.active': { backgroundColor: 'rgba(255,255,255,.18)' } }}
            >
              Содержимое
            </Button>
            <Button
              component={NavLink}
              to="/products"
              color="inherit"
              startIcon={<AcUnitRoundedIcon />}
              sx={{ borderRadius: 2, '&.active': { backgroundColor: 'rgba(255,255,255,.18)' } }}
            >
              Продукты
            </Button>
          </Box>
          {user ? <Typography variant="body2">{user.username}</Typography> : null}
          <Button
            color="inherit"
            onClick={onLogout}
            variant="outlined"
            size="small"
            startIcon={<LogoutRoundedIcon />}
            sx={{ borderColor: 'rgba(255,255,255,.55)', borderRadius: 2 }}
          >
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
