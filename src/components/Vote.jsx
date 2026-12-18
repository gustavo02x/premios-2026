import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import NameGrid from './NameGrid'
import Title from './Title'

export default function Vote({ cat, index, total, teams, selected, votes, cats, onSelect, onBack, onNext, nextLabel }) {
  const Icon = cat.icon
  return (
    <section className="screen step">
      <header className="step-head">
        <div className="progress" aria-label={`Categoría ${index + 1} de ${total}`}>
          {cats.map((c, i) => (
            <span key={c.id} className="seg">
              <motion.span
                className="seg-fill"
                initial={false}
                animate={{ scaleX: votes[c.id] || i < index ? 1 : i === index ? 0.35 : 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </span>
          ))}
        </div>
        <motion.div
          className="medal"
          initial={{ scale: 0, rotate: -120 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.05 }}
        >
          <Icon size={30} strokeWidth={1.6} />
        </motion.div>
        <p className="kicker">
          Categoría {index + 1} de {total}
        </p>
        <Title text={cat.name} as="h2" className="cat-title" delay={0.1} />
        <motion.p className="cat-desc" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          {cat.desc}
        </motion.p>
      </header>

      <NameGrid teams={teams} selected={selected} onSelect={onSelect} groupId={cat.id} />

      <footer className="bar">
        <button type="button" className="btn-ghost" onClick={onBack}>
          <ChevronLeft size={20} /> Atrás
        </button>
        <motion.button
          type="button"
          className="btn-gold"
          disabled={!selected}
          onClick={onNext}
          animate={selected ? { scale: [1, 1.06, 1] } : {}}
          transition={{ duration: 0.4 }}
        >
          {nextLabel} <ChevronRight size={20} />
        </motion.button>
      </footer>
    </section>
  )
}
