import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import Background from './components/Background'
import Intro from './components/Intro'
import Who from './components/Who'
import Vote from './components/Vote'
import Review from './components/Review'
import Done from './components/Done'
import Closed from './components/Closed'
import { CATEGORIES, NAMES, TEAMS } from './data'
import { submitVotes, loadDraft, saveDraft, hasVoted, resetAll, getStatus, TEST_MODE } from './api'

const AUTO_NEXT_MS = 650

const slide = {
  enter: (dir) => ({ opacity: 0, x: dir * 60 }),
  center: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 160, damping: 22 } },
  exit: (dir) => ({ opacity: 0, x: dir * -60, transition: { duration: 0.22 } }),
}

export default function App() {
  const [state, setState] = useState(() => {
    if (hasVoted()) return { screen: 'done', voter: null, votes: {}, idx: 0, fresh: false }
    const d = loadDraft()
    return d && d.screen !== 'done' && d.screen !== 'closed' ? { ...d, fresh: false } : { screen: 'intro', voter: null, votes: {}, idx: 0 }
  })
  const [dir, setDir] = useState(1)
  const [fromReview, setFromReview] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const timer = useRef(null)

  const { screen, voter, votes, idx } = state
  const set = (patch) => setState((s) => ({ ...s, ...patch }))

  useEffect(() => {
    if (screen !== 'done' && screen !== 'closed') saveDraft({ screen, voter, votes, idx })
  }, [screen, voter, votes, idx])

  useEffect(() => () => clearTimeout(timer.current), [])

  // Si el administrador ya cerró la votación, se avisa de entrada.
  useEffect(() => {
    if (screen === 'done') return
    getStatus()
      .then((s) => s.open === false && setState((st) => (st.screen === 'done' ? st : { ...st, screen: 'closed' })))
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
  // Opciones agrupadas por equipo, sin la persona que vota (y solo finalistas si hay segunda ronda).
  const teamsFor = (c) => {
    const allowed = new Set(c.nominees?.length ? c.nominees : NAMES)
    allowed.delete(voter)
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
    if (idx === 0) go('who', {}, -1)
    else go('vote', { idx: idx - 1 }, -1)
  }

  const pick = (name) => {
    set({ votes: { ...votes, [cat.id]: name } })
    clearTimeout(timer.current)
    timer.current = setTimeout(next, AUTO_NEXT_MS)
  }

  const pickVoter = (name) => {
    // Si cambia de identidad, borra votos hacia sí mismo.
    const clean = Object.fromEntries(Object.entries(votes).filter(([, v]) => v !== name))
    set({ voter: name, votes: clean })
  }

  const send = async () => {
    setSending(true)
    setError('')
    try {
      await submitVotes({ voter, votes })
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
    go('intro', { voter: null, votes: {}, idx: 0, fresh: false }, -1)
  }

  const key = screen === 'vote' ? `vote-${idx}` : screen

  return (
    <MotionConfig reducedMotion="user">
      <Background />
      <AnimatePresence mode="wait" custom={dir} initial={false}>
        <motion.main key={key} custom={dir} variants={slide} initial="enter" animate="center" exit="exit">
          {screen === 'intro' && <Intro onStart={() => go(voter ? 'vote' : 'who')} />}
          {screen === 'who' && (
            <Who voter={voter} onPick={pickVoter} onBack={() => go('intro', {}, -1)} onNext={() => go('vote', { idx: 0 })} />
          )}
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
          {screen === 'done' && <Done testMode={TEST_MODE} onReset={reset} fresh={state.fresh} />}
        </motion.main>
      </AnimatePresence>
    </MotionConfig>
  )
}
