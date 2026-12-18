import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Lock, LockOpen, MonitorPlay, QrCode, RefreshCw, Sparkles, Trash2, Users } from 'lucide-react'
import Background from '../components/Background'
import logo from '../assets/logo.webp'
import Ceremony from './Ceremony'
import { tally, missingVoters } from './results'
import { CATEGORIES, NAMES } from '../data'
import { getResults, setOpen, resetVotes, seedDemo, TEST_MODE, TEST_PIN } from '../api'

const PIN_KEY = 'premios2026:pin'
const session = {
  get: () => { try { return sessionStorage.getItem(PIN_KEY) || '' } catch { return '' } },
  set: (v) => { try { v ? sessionStorage.setItem(PIN_KEY, v) : sessionStorage.removeItem(PIN_KEY) } catch { /* nada */ } },
}

export default function Admin() {
  const [pin, setPin] = useState(session.get)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [ceremony, setCeremony] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  const load = useCallback(async (p) => {
    try {
      const r = await getResults(p)
      if (!r.ok) {
        setError(r.error === 'pin' ? 'PIN incorrecto.' : 'No se pudieron leer los votos.')
        setData(null)
        setPin('')
        session.set('')
        return
      }
      setError('')
      setData(r)
    } catch {
      setError('Sin conexión con la hoja de votos. Reintentando…')
    }
  }, [])

  useEffect(() => {
    if (!pin) return
    load(pin)
    if (ceremony) return
    const id = setInterval(() => load(pin), 5000)
    return () => clearInterval(id)
  }, [pin, ceremony, load])

  const results = useMemo(() => (data ? tally(data.rows) : []), [data])
  const missing = useMemo(() => (data ? missingVoters(data.rows) : []), [data])

  if (!pin || !data) return <PinGate onSubmit={(p) => { session.set(p); setPin(p) }} error={error} loading={!!pin && !data} />

  const toggleOpen = async () => {
    setBusy(true)
    try {
      await setOpen(pin, !data.open)
      await load(pin)
    } finally {
      setBusy(false)
    }
  }
  const doReset = async () => {
    if (!confirmReset) return setConfirmReset(true)
    setBusy(true)
    try {
      await resetVotes(pin)
      await load(pin)
    } finally {
      setBusy(false)
      setConfirmReset(false)
    }
  }

  const voted = data.rows.length
  const pct = Math.round((voted / NAMES.length) * 100)

  return (
    <MotionConfig reducedMotion="user">
      <Background />
      <AnimatePresence>{ceremony && <Ceremony results={results} onExit={() => setCeremony(false)} />}</AnimatePresence>
      <div className="admin">
        <header className="admin-top">
          <img src={logo} alt="" className="admin-logo" />
          <div>
            <p className="kicker">Panel del administrador</p>
            <h1 className="admin-title">Resultados en vivo</h1>
          </div>
          <span className={`pill${data.open ? ' open' : ''}`}>
            <motion.span className="dot" animate={data.open ? { opacity: [1, 0.3, 1] } : {}} transition={{ duration: 1.4, repeat: Infinity }} />
            {data.open ? 'Votación abierta' : 'Votación cerrada'}
          </span>
        </header>

        {TEST_MODE && (
          <div className="test-note">
            Modo prueba: los votos se guardan solo en este navegador.
            <button type="button" className="link" onClick={() => { seedDemo(NAMES, CATEGORIES); load(pin) }}>
              Cargar votos de ejemplo
            </button>
          </div>
        )}

        <section className="admin-hero">
          <div className="count">
            <Users size={22} />
            <span className="count-num">
              <motion.b key={voted} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{voted}</motion.b>
              <small>de {NAMES.length} votaron</small>
            </span>
            <div className="count-bar"><motion.span animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 80, damping: 20 }} /></div>
          </div>
          <div className="actions">
            <button type="button" className="btn-gold" onClick={() => setCeremony(true)} disabled={!voted}>
              <Sparkles size={18} /> Revelar ganadores
            </button>
            <button type="button" className="btn-ghost" onClick={toggleOpen} disabled={busy}>
              {data.open ? <><Lock size={18} /> Cerrar votación</> : <><LockOpen size={18} /> Reabrir votación</>}
            </button>
            <a className="btn-ghost" href="#pantalla" target="_blank" rel="noreferrer">
              <QrCode size={18} /> Pantalla con QR
            </a>
            <button type="button" className="btn-ghost" onClick={() => load(pin)}>
              <RefreshCw size={18} /> Actualizar
            </button>
          </div>
        </section>

        {missing.length > 0 && (
          <details className="missing">
            <summary>Faltan votar: {missing.length}</summary>
            <div className="missing-list">{missing.map((n) => <span key={n}>{n}</span>)}</div>
          </details>
        )}

        <section className="cat-grid">
          {results.map(({ cat, ranking, total }, i) => {
            const Icon = cat.icon
            const max = ranking[0]?.votes || 1
            return (
              <motion.article
                key={cat.id}
                className="cat-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <header>
                  <span className="review-icon"><Icon size={18} /></span>
                  <h2>{cat.name}</h2>
                  <small>{total} votos</small>
                </header>
                {ranking.length === 0 && <p className="muted">Aún sin votos.</p>}
                <ol className="bars">
                  {ranking.slice(0, 5).map((r, j) => (
                    <motion.li key={r.name} layout>
                      <span className="bar-name">{j === 0 && <span className="crown">1</span>}{r.name}</span>
                      <span className="bar-track">
                        <motion.span
                          className={j === 0 ? 'lead' : ''}
                          initial={{ width: 0 }}
                          animate={{ width: `${(r.votes / max) * 100}%` }}
                          transition={{ type: 'spring', stiffness: 70, damping: 18 }}
                        />
                      </span>
                      <b>{r.votes}</b>
                    </motion.li>
                  ))}
                </ol>
              </motion.article>
            )
          })}
        </section>

        <footer className="admin-foot">
          <button type="button" className={`btn-ghost danger${confirmReset ? ' armed' : ''}`} onClick={doReset} disabled={busy}>
            <Trash2 size={16} /> {confirmReset ? 'Toca otra vez para borrar todo' : 'Borrar todos los votos'}
          </button>
          <button type="button" className="link" onClick={() => { session.set(''); setPin(''); setData(null) }}>
            Salir del panel
          </button>
        </footer>
      </div>
    </MotionConfig>
  )
}

function PinGate({ onSubmit, error, loading }) {
  const [value, setValue] = useState('')
  return (
    <MotionConfig reducedMotion="user">
      <Background />
      <form
        className="screen intro"
        onSubmit={(e) => {
          e.preventDefault()
          if (value.trim()) onSubmit(value.trim())
        }}
      >
        <motion.img src={logo} alt="" className="gate-logo" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} />
        <h1 className="cat-title">Panel de resultados</h1>
        <p className="lead">Ingresa el PIN del administrador.</p>
        <label className="pin">
          <MonitorPlay size={18} aria-hidden="true" />
          <input id="pin" type="password" inputMode="numeric" autoComplete="off" placeholder="PIN" value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn-gold big" disabled={loading}>
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
        {TEST_MODE && <p className="muted">Modo prueba: el PIN es {TEST_PIN}.</p>}
      </form>
    </MotionConfig>
  )
}
