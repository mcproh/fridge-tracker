// Показывает ошибку только если сообщение передано родительским компонентом.
export default function ErrorMessage({ message }) {
  if (!message) {
    return null
  }
  return (
    <p className="error" role="alert">
      {message}
    </p>
  )
}
