// Форма входа отправляет данные в auth.login и переходит на /items после успеха.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, takeNotice } from '../auth'
import Button from '../components/Button'
import ErrorMessage from '../components/ErrorMessage'
import Field from '../components/Field'

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [notice] = useState(() => takeNotice())

  async function onSubmit(event) {
    event.preventDefault()
    setLoading(true)
    const message = await login(username, password)
    setLoading(false)
    if (message) {
      setError(message)
      return
    }
    navigate('/items', { replace: true })
  }

  return (
    <form className="login" onSubmit={onSubmit}>
      <h1>Вход</h1>
      {notice ? <p className="notice">{notice}</p> : null}
      <ErrorMessage message={error} />
      <Field
        label="Логин"
        name="username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        autoComplete="username"
      />
      <Field
        label="Пароль"
        name="password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        autoComplete="current-password"
      />
      <Button type="submit" loading={loading}>Войти</Button>
      <p className="hint">
        Нет аккаунта? <Link to="/register">Регистрация</Link>
      </p>
    </form>
  )
}
