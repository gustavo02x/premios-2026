import { useEffect, useState } from 'react'
import { MotionConfig, motion } from 'motion/react'
import QRCode from 'qrcode'
import Background from '../components/Background'
import Logo from '../components/Logo'
import Title from '../components/Title'
import { EVENT, NAMES } from '../data'
import { getStatus } from '../api'

// Pantalla para proyectar: QR grande + contador en vivo.
export default function Pantalla() {
  const url = location.href.split('#')[0]
  const [svg, setSvg] = useState('')
  const [status, setStatus] = useState(null)

  useEffect(() => {
    QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0b0a0c', light: '#ffffff' } }).then(setSvg)
  }, [url])

  useEffect(() => {
    const tick = () => getStatus().then(setStatus).catch(() => {})
    tick()
    const id = setInterval(tick, 5000)
    return () => clearInterval(id)
  }, [])

  const count = status?.count ?? 0
  return (
    <MotionConfig reducedMotion="user">
      <Background />
      <main className="pantalla">
        <section className="pantalla-left">
          <Logo size={130} />
          <p className="kicker">Integración {EVENT.year}</p>
          <Title text={EVENT.title} className="title" delay={0.3} />
          <p className="pantalla-cta">{status?.open === false ? 'La votación está cerrada' : 'Escanea el código y vota'}</p>
          <div className="pantalla-count">
            <motion.b key={count} initial={{ scale: 1.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{count}</motion.b>
            <span>de {NAMES.length} ya votaron</span>
          </div>
        </section>
        <motion.section
          className="qr-card"
          initial={{ opacity: 0, rotateY: -30, scale: 0.9 }}
          animate={{ opacity: 1, rotateY: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 70, damping: 14, delay: 0.5 }}
        >
          <div className="qr" dangerouslySetInnerHTML={{ __html: svg }} />
          <p className="qr-url">{url.replace(/^https?:\/\//, '')}</p>
        </motion.section>
      </main>
    </MotionConfig>
  )
}
