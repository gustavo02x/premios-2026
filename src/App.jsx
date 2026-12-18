import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import Background from './components/Background'
import Intro from './components/Intro'
import Vote from './components/Vote'
import Review from './components/Review'
import Done from './components/Done'
import Closed from './components/Closed'
import { CATEGORIES, NAMES, TEAMS } from './data'
import { submitVotes, loadDraft, saveDraft, hasVoted, resetAll, getStatus } from './api'

const AUTO_NEXT_MS = 650

const slide = {
  enter: (dir) => ({ opacity: 0, x: dir * 60 }),
  center: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 160, damping: 22 } },
  exit: (dir) => ({ opacity: 0, x: dir * -60, transition: { duration: 0.22 } }),
}

export default function App() {
  const [state, setState] = useState(() => {
    if (hasVoted()) return { screen: 'done', votes: {}, idx: 0, fresh: false }
    const d = loadDraft()
    return d && ['vote', 'review'].includes(d.screen) ? { screen: d.screen, votes: d.votes || {}, idx: d.idx || 0 } : { screen: 'intro', votes: {}, idx: 0 }
  })
  const [dir, setDir] = useState(1)
  const [fromReview, setFromReview] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const timer = useRef(null)

  const { screen, votes, idx } = state
  const set = (patch) => setState((s) => ({ ...s, ...patch }))

  useEffect(() => {
    if (screen !== 'done' && screen !== 'closed') saveDraft({ screen, votes, idx })
  }, [screen, votes, idx])

  useEffect(() => () => clearTimeout(timer.current), [])

  // Al abrir: si la votación está cerrada se avisa; si la hoja se vació (votos de prueba
  // borrados), este celular olvida que ya votó y puede votar de nuevo.
  useEffect(() => {
    getStatus()
      .then((s) => {
        if (s.open === false) setState((st) => (st.screen === 'done' ? st : { ...st, screen: 'closed' }))
        else if (s.count === 0 && hasVoted()) {
          resetAll()
          setState({ screen: 'intro', votes: {}, idx: 0, fresh: false })
        }
      })
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [screen, idx])

  const go = (screenName, patch = {}, d = 1) => {
    clearTimeout(timer.current)
    setDir(d)
    set({ screen: screenName, ...patch })
  }

  const cat = CATEGORIES[idx]
  // Opciones agrupadas por equipo (solo finalistas si hay segunda ronda).
  const teamsFor = (c) => {
    const allowed = new Set(c.nominees?.length ? c.nominees : NAMES)
    return TEAMS.map((t) => ({ ...t, members: t.members.filter((n) => allowed.has(n)) })).filter((t) => t.members.length)
  }

  const next = () => {
    if (fromReview || idx === CATEGORIES.length - 1) {
      setFromReview(false)
      go('review')
    } else go('vote', { idx: idx + 1 })
  }
  const back = () => {
    if (fromReview) {
      setFromReview(false)
      return go('review', {}, -1)
    }
    if (idx === 0) go('intro', {}, -1)
    else go('vote', { idx: idx - 1 }, -1)
  }

  const pick = (name) => {
    set({ votes: { ...votes, [cat.id]: name } })
    clearTimeout(timer.current)
    timer.current = setTimeout(next, AUTO_NEXT_MS)
  }

  const send = async () => {
    setSending(true)
    setError('')
    try {
      await submitVotes({ votes })
      go('done', { fresh: true })
    } catch (e) {
      if (e.code === 'closed') go('closed')
      else setError('No se pudo enviar. Revisa tu conexión e inténtalo otra vez.')
    } finally {
      setSending(false)
    }
  }

  const reset = () => {
    resetAll()
    setFromReview(false)
    go('intro', { votes: {}, idx: 0, fresh: false }, -1)
  }

  const key = screen === 'vote' ? `vote-${idx}` : screen

  return (
    <MotionConfig reducedMotion="user">
      <Background />
      <AnimatePresence mode="wait" custom={dir} initial={false}>
        <motion.main key={key} custom={dir} variants={slide} initial="enter" animate="center" exit="exit">
          {screen === 'intro' && <Intro onStart={() => go('vote', { idx: 0 })} />}
          {screen === 'vote' && (
            <Vote
              cat={cat}
              index={idx}
              total={CATEGORIES.length}
              cats={CATEGORIES}
              votes={votes}
              teams={teamsFor(cat)}
              selected={votes[cat.id]}
              onSelect={pick}
              onBack={back}
              onNext={next}
              nextLabel={fromReview || idx === CATEGORIES.length - 1 ? 'Ver resumen' : 'Siguiente'}
            />
          )}
          {screen === 'review' && (
            <Review
              cats={CATEGORIES}
              votes={votes}
              sending={sending}
              error={error}
              onBack={() => go('vote', { idx: CATEGORIES.length - 1 }, -1)}
              onEdit={(i) => {
                setFromReview(true)
                go('vote', { idx: i }, -1)
              }}
              onSend={send}
            />
          )}
          {screen === 'closed' && <Closed />}
          {screen === 'done' && <Done onReset={reset} fresh={state.fresh} />}
        </motion.main>
      </AnimatePresence>
    </MotionConfig>
  )
}
