// Форма регистрации собирает профиль и передаёт его в auth.register.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../auth'
import Button from '../components/Button'
import ErrorMessage from '../components/ErrorMessage'
import Field from '../components/Field'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import AcUnitRoundedIcon from '@mui/icons-material/AcUnitRounded'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '', firstName: '', lastName: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function changeField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function onSubmit(event) {
    event.preventDefault()
    setLoading(true)
    const message = await register(form)
    setLoading(false)
    if (message) {
      setError(message)
      return
    }
    // бэкенд сразу выдал токен — заходим в приложение
    navigate('/items', { replace: true })
  }

  return (
    <Container maxWidth="xs" sx={{ py: { xs: 5, sm: 9 } }}>
      <Paper
        component="form"
        onSubmit={onSubmit}
        elevation={0}
        sx={{ p: 4, display: 'grid', gap: 2, border: '1px solid', borderColor: 'rgba(25,118,163,.18)', boxShadow: '0 18px 50px rgba(21,90,120,.14)' }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'primary.main' }}>
          <AcUnitRoundedIcon />
          <Typography variant="h5" component="h1" sx={{ fontWeight: 800 }}>Регистрация</Typography>
        </Box>
        <ErrorMessage message={error} />
      <Field label="Имя" name="firstName" value={form.firstName} onChange={changeField} />
      <Field label="Фамилия" name="lastName" value={form.lastName} onChange={changeField} />
      <Field
        label="Логин"
        name="username"
        value={form.username}
        onChange={changeField}
        autoComplete="username"
      />
      <Field
        label="Пароль (не короче 6 символов)"
        name="password"
        type="password"
        value={form.password}
        onChange={changeField}
        autoComplete="new-password"
      />
        <Button type="submit" loading={loading}>Создать аккаунт</Button>
        <Typography variant="body2">
          Уже есть аккаунт? <Link to="/login">Вход</Link>
        </Typography>
      </Paper>
    </Container>
  )
}
