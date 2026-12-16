// Форма входа отправляет данные в auth.login и переходит на /items после успеха.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, takeNotice } from '../auth'
import Button from '../components/Button'
import ErrorMessage from '../components/ErrorMessage'
import Field from '../components/Field'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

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
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Paper component="form" onSubmit={onSubmit} elevation={2} sx={{ p: 4, display: 'grid', gap: 2 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>Вход</Typography>
        {notice ? <Typography color="success.main">{notice}</Typography> : null}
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
        <Typography variant="body2">
          Нет аккаунта? <Link to="/register">Регистрация</Link>
        </Typography>
      </Paper>
    </Container>
  )
}
