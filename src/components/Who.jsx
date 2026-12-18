import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import NameGrid from './NameGrid'
import Title from './Title'
import { TEAMS } from '../data'

export default function Who({ voter, onPick, onBack, onNext }) {
  return (
    <section className="screen step">
      <header className="step-head">
        <motion.p className="kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          Antes de empezar
        </motion.p>
        <Title text="¿Quién eres?" as="h2" className="cat-title" />
        <motion.p className="cat-desc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          Así no apareces en tu propia votación.
        </motion.p>
      </header>
      <NameGrid teams={TEAMS} selected={voter} onSelect={onPick} groupId="who" />
      <footer className="bar">
        <button type="button" className="btn-ghost" onClick={onBack}>
          <ChevronLeft size={20} /> Inicio
        </button>
        <motion.button
          type="button"
          className="btn-gold"
          disabled={!voter}
          onClick={onNext}
          animate={voter ? { scale: [1, 1.06, 1] } : {}}
          transition={{ duration: 0.4 }}
        >
          Continuar <ChevronRight size={20} />
        </motion.button>
      </footer>
    </section>
  )
}
