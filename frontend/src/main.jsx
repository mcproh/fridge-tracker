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
const theme = createTheme({
  palette: {
    primary: { main: '#166534' },
    background: { default: '#f4f7f5', paper: '#ffffff' },
  },
  shape: { borderRadius: 8 },
  typography: { fontFamily: 'Roboto, Arial, sans-serif' },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      // ThemeProvider передаёт тему всем MUI-компонентам ниже по дереву React.
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </Provider>
  </StrictMode>,
)
