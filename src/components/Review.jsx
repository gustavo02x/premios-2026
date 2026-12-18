import { motion } from 'motion/react'
import { ChevronLeft, Pencil, Send } from 'lucide-react'
import Title from './Title'
import { initials } from './NameGrid'

const list = { show: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } } }
const row = {
  hidden: { opacity: 0, x: -24 },
  show: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 220, damping: 22 } },
}

export default function Review({ cats, votes, onEdit, onBack, onSend, sending, error }) {
  const missing = cats.some((c) => !votes[c.id])
  return (
    <section className="screen step">
      <header className="step-head">
        <p className="kicker">Último paso</p>
        <Title text="Tus votos" as="h2" className="cat-title" />
        <motion.p className="cat-desc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          Toca una categoría si quieres cambiar tu voto.
        </motion.p>
      </header>

      <motion.ul className="review" variants={list} initial="hidden" animate="show">
        {cats.map((c, i) => {
          const Icon = c.icon
          return (
            <motion.li key={c.id} variants={row}>
              <button type="button" className="review-row" onClick={() => onEdit(i)}>
                <span className="review-icon">
                  <Icon size={20} strokeWidth={1.7} />
                </span>
                <span className="review-text">
                  <span className="review-cat">{c.name}</span>
                  <span className="review-name">{votes[c.id]}</span>
                </span>
                <span className="avatar sm">{initials(votes[c.id] || '?')}</span>
                <Pencil size={16} className="review-edit" aria-label="Cambiar" />
              </button>
            </motion.li>
          )
        })}
      </motion.ul>

      {error && <p className="error">{error}</p>}

      <footer className="bar">
        <button type="button" className="btn-ghost" onClick={onBack} disabled={sending}>
          <ChevronLeft size={20} /> Atrás
        </button>
        <motion.button
          type="button"
          className={`btn-gold${sending ? ' loading' : ''}`}
          onClick={onSend}
          disabled={sending || missing}
          whileTap={{ scale: 0.95 }}
        >
          {sending ? (
            <>
              <motion.span
                className="spinner"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
              />
              Enviando
            </>
          ) : (
            <>
              Enviar votos <Send size={18} />
            </>
          )}
        </motion.button>
      </footer>
    </section>
  )
}
