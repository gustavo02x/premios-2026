import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Maximize, X } from 'lucide-react'
import Confetti from '../components/Confetti'
import Title from '../components/Title'
import logo from '../assets/logo.webp'
import { EVENT } from '../data'

const PHASES = ['intro', 'nominees', 'drum', 'winner']
const DRUM_MS = 2600

// Ceremonia para proyectar: por cada categoría → presentación, nominados, redoble y ganador.
export default function Ceremony({ results, onExit }) {
  const steps = useMemo(() => {
    const s = [{ phase: 'opening' }]
    results.forEach((r, i) => {
      if (!r.winners.length) s.push({ phase: 'empty', i })
      else PHASES.forEach((phase) => s.push({ phase, i }))
    })
    s.push({ phase: 'final' })
    return s
  }, [results])

  const [at, setAt] = useState(0)
  const step = steps[at]
  const next = useCallback(() => setAt((a) => Math.min(a + 1, steps.length - 1)), [steps.length])
  const prev = useCallback(() => setAt((a) => Math.max(a - 1, 0)), [])

  useEffect(() => {
    const onKey = (e) => {
      if (['ArrowRight', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.preventDefault(); next() }
      if (['ArrowLeft', 'PageUp'].includes(e.key)) prev()
      if (e.key === 'Escape' && !document.fullscreenElement) onExit()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [next, prev, onExit])

  // El redoble avanza solo.
  useEffect(() => {
    if (step.phase !== 'drum') return
    const id = setTimeout(next, DRUM_MS)
    return () => clearTimeout(id)
  }, [step.phase, next])

  const fullscreen = () => {
    try {
      document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
    } catch { /* no disponible */ }
  }

  const r = step.i != null ? results[step.i] : null
  const key = `${at}`

  return (
    <motion.div className="ceremony" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={next}>
      <div className="spot" aria-hidden="true" />
      <div className="cer-tools" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="icon-btn" onClick={prev} aria-label="Anterior"><ChevronLeft size={20} /></button>
        <button type="button" className="icon-btn" onClick={next} aria-label="Siguiente"><ChevronRight size={20} /></button>
        <button type="button" className="icon-btn" onClick={fullscreen} aria-label="Pantalla completa"><Maximize size={18} /></button>
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Salir"><X size={20} /></button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          className="cer-stage"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.03, transition: { duration: 0.25 } }}
          transition={{ duration: 0.5 }}
        >
          {step.phase === 'opening' && (
            <>
              <motion.img src={logo} alt="" className="cer-logo" initial={{ scale: 0.5, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 80, damping: 12 }} />
              <Title text={EVENT.title} className="title" delay={0.3} />
              <motion.p className="cer-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
                Y los ganadores {EVENT.year} son…
              </motion.p>
            </>
          )}

          {r && step.phase === 'intro' && <CatHeader r={r} big />}

          {r && step.phase === 'empty' && (
            <>
              <CatHeader r={r} />
              <p className="cer-sub">Esta categoría no recibió votos.</p>
            </>
          )}

          {r && step.phase === 'nominees' && (
            <>
              <CatHeader r={r} />
              <motion.p className="cer-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Los nominados son…</motion.p>
              <div className="nominees">
                {r.nominees.map((n, j) => (
                  <motion.div
                    key={n}
                    className="nominee"
                    initial={{ opacity: 0, y: 40, rotateX: -50 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ delay: 0.6 + j * 0.8, type: 'spring', stiffness: 120, damping: 14 }}
                  >
                    {n}
                  </motion.div>
                ))}
              </div>
            </>
          )}

          {r && step.phase === 'drum' && (
            <>
              <CatHeader r={r} />
              <motion.p
                className="drum"
                animate={{ scale: [1, 1.06, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                Y el premio es para…
              </motion.p>
            </>
          )}

          {r && step.phase === 'winner' && (
            <>
              <Confetti count={120} burst={at} />
              <CatHeader r={r} />
              {r.winners.length > 1 && <p className="cer-sub">¡Empate!</p>}
              <div className="winners">
                {r.winners.map((w, j) => (
                  <motion.h2
                    key={w.name}
                    className="winner"
                    initial={{ opacity: 0, scale: 0.3, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 11, delay: 0.15 + j * 0.3 }}
                  >
                    {w.name}
                  </motion.h2>
                ))}
              </div>
              <motion.div className="winner-rays" aria-hidden="true" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, rotate: 30 }} transition={{ duration: 6, ease: 'linear' }} />
            </>
          )}

          {step.phase === 'final' && (
            <>
              <Title text={`Ganadores ${EVENT.year}`} className="title sm" />
              <div className="final-grid">
                {results.map((x, j) => {
                  const Icon = x.cat.icon
                  return (
                    <motion.div
                      key={x.cat.id}
                      className="final-card"
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + j * 0.12 }}
                    >
                      <span className="review-icon"><Icon size={18} /></span>
                      <small>{x.cat.name}</small>
                      <b>{x.winners.map((w) => w.name).join(' y ') || 'Sin votos'}</b>
                    </motion.div>
                  )
                })}
              </div>
              <Confetti count={90} burst={-1} />
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="cer-dots" aria-hidden="true">
        {results.map((x, j) => (
          <span key={x.cat.id} className={step.i === j ? 'on' : step.i > j || step.phase === 'final' ? 'done' : ''} />
        ))}
      </div>
      {at === 0 && <p className="cer-hint">Clic, espacio o → para avanzar</p>}
    </motion.div>
  )
}

function CatHeader({ r, big }) {
  const Icon = r.cat.icon
  return (
    <div className={`cer-cat${big ? ' big' : ''}`}>
      <motion.span className="medal" initial={{ scale: 0, rotate: -120 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 13 }}>
        <Icon size={big ? 44 : 28} strokeWidth={1.6} />
      </motion.span>
      <Title text={r.cat.name} as="h2" className="cat-title" delay={0.15} />
      {big && (
        <motion.p className="cer-desc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          {r.cat.desc}
        </motion.p>
      )}
    </div>
  )
}
