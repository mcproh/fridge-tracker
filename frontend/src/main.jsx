// Точка входа: подключает Redux-хранилище ко всему React-приложению.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import App from './App.jsx'
import { store } from './store/store'
import './index.css'
import './App.css'

// Глобальная MUI-тема задаёт единый дизайн, шрифт и основной цвет всем компонентам приложения.
// Морозная тема: холодный фон, ледяные поверхности и синий акцент для дат и действий.
const theme = createTheme({
  palette: {
    primary: { main: '#1976a3', dark: '#155a78', light: '#64b5cf' },
    secondary: { main: '#8dd9e8' },
    background: { default: '#eef7fa', paper: '#ffffff' },
    text: { primary: '#163b4a', secondary: '#66818b' },
  },
  shape: { borderRadius: 10 },
  typography: { fontFamily: 'Trebuchet MS, sans-serif' },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      {/* ThemeProvider передаёт тему всем MUI-компонентам ниже по дереву React. */}
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </Provider>
  </StrictMode>,
)
