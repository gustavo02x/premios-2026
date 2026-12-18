import { motion } from 'motion/react'
import { ChevronRight } from 'lucide-react'
import Logo from './Logo'
import Title from './Title'
import { EVENT, CATEGORIES } from '../data'

export default function Intro({ onStart }) {
  return (
    <section className="screen intro">
      <Logo size={170} />
      <div className="intro-text">
        <motion.p className="kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          Integración {EVENT.year}
        </motion.p>
        <Title text={EVENT.title} className="title" delay={0.35} />
        <motion.div
          className="year"
          initial={{ opacity: 0, scaleX: 0.4 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.9, duration: 0.6, ease: 'easeOut' }}
        >
          <span />
          {EVENT.year}
          <span />
        </motion.div>
        <motion.p className="lead" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
          {CATEGORIES.length} categorías · 1 voto por categoría
        </motion.p>
        <motion.button
          type="button"
          className="btn-gold big"
          onClick={onStart}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, type: 'spring', stiffness: 200, damping: 16 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          Empezar a votar <ChevronRight size={20} />
        </motion.button>
      </div>
    </section>
  )
}
