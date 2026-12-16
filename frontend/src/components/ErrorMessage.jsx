// MUI Alert централизует визуальное и семантическое отображение ошибок.
// Компонент ничего не запрашивает сам: Redux или auth передают ему готовый текст.
import Alert from '@mui/material/Alert'

export default function ErrorMessage({ message }) {
  if (!message) {
    return null
  }
  return (
    <Alert severity="error" sx={{ mb: 1 }}>
      {message}
    </Alert>
  )
}
