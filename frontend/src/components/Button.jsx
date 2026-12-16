// Универсальная кнопка с общими состояниями загрузки и блокировки.
import Spinner from './Spinner'

export default function Button({
  children,
  loading = false,
  disabled = false,
  type = 'button',
  onClick,
}) {
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} aria-busy={loading}>
      {loading ? <Spinner /> : children}
    </button>
  )
}
