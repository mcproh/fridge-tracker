// Форма регистрации собирает профиль и передаёт его в auth.register.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../auth'
import Button from '../components/Button'
import ErrorMessage from '../components/ErrorMessage'
import Field from '../components/Field'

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
    <form className="login" onSubmit={onSubmit}>
      <h1>Регистрация</h1>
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
      <p className="hint">
        Уже есть аккаунт? <Link to="/login">Вход</Link>
      </p>
    </form>
  )
}
