// MUI CircularProgress используется для общего loading страницы и состояния кнопки.
// size='page' меняет размер индикатора, а остальные вызовы используют компактный вариант.
import CircularProgress from '@mui/material/CircularProgress'

export default function Spinner({ size = 'button' }) {
  return (
    <CircularProgress
      size={size === 'page' ? 40 : 16}
      thickness={size === 'page' ? 4 : 5}
      aria-label="Загрузка"
    />
  )
}
