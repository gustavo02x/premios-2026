import { useEffect, useState } from 'react'
import App from './App'
import Admin from './admin/Admin'
import Pantalla from './admin/Pantalla'

// Rutas: (vacío) votación · #pantalla QR para proyectar · #admin panel de resultados
const current = () => location.hash.replace('#', '')

export default function Root() {
  const [route, setRoute] = useState(current)
  useEffect(() => {
    const onHash = () => setRoute(current())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  if (route === 'admin') return <Admin />
  if (route === 'pantalla') return <Pantalla />
  return <App />
}
