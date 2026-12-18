import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Root from './Root.jsx'
import logo from './assets/logo.webp'
import './styles.css'

// El logo también como ícono de la pestaña.
const icon = document.createElement('link')
icon.rel = 'icon'
icon.href = logo
document.head.appendChild(icon)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
