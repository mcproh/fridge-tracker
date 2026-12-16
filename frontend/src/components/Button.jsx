// Универсальная MUI-кнопка переиспользуется в формах и CRUD-действиях.
// loading блокирует кнопку и заменяет подпись спиннером во время async-состояния thunk.
import MuiButton from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'

export default function Button({
  children,
  loading = false,
  disabled = false,
  type = 'button',
  onClick,
  variant = 'contained',
}) {
  return (
    <MuiButton
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      variant={variant}
      size="small"
      aria-busy={loading}
      startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
    >
      {loading ? 'Загрузка' : children}
    </MuiButton>
  )
}
