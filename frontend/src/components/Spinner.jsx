// Индикатор загрузки для кнопки или страницы.
export default function Spinner({ size = 'button' }) {
  const className = size === 'page' ? 'spinner spinner-page' : 'spinner'
  return <span className={className} role="status" aria-label="Загрузка" />
}
