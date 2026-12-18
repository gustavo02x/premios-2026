import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import NameGrid from './NameGrid'
import Title from './Title'

const INTRO_MS = 2300
const spring = { type: 'spring', stiffness: 130, damping: 22 }

// Cada categoría abre con su nombre en grande; luego el encabezado se encoge
// y queda fijo arriba mientras aparecen los nombres para votar.
export default function Vote({ cat, index, total, teams, selected, votes, cats, onSelect, onBack, onNext, nextLabel }) {
  const Icon = cat.icon
  const [compact, setCompact] = useState(!!selected)

  useEffect(() => {
    if (compact) return
    const id = setTimeout(() => setCompact(true), INTRO_MS)
    return () => clearTimeout(id)
  }, [compact])

  return (
    <section className="screen step">
      <div className={`step-top ${compact ? 'compact' : 'hero'}`} onClick={() => setCompact(true)}>
        <motion.div layout="position" transition={spring} className="progress" aria-label={`Categoría ${index + 1} de ${total}`}>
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
        </motion.div>

        <motion.div layout transition={spring} className="cat-head">
          <motion.div
            layout
            transition={spring}
            className="medal"
            initial={{ scale: 0, rotate: -120 }}
            animate={{ scale: 1, rotate: 0 }}
          >
            <Icon size={30} strokeWidth={1.6} />
          </motion.div>
          <motion.div layout transition={spring} className="cat-text">
            <motion.p layout="position" transition={spring} className="kicker">
              Categoría {index + 1} de {total}
            </motion.p>
            <motion.div layout transition={spring}>
              <Title text={cat.name} as="h2" className="cat-title" delay={0.15} />
            </motion.div>
            <motion.p
              layout="position"
              transition={spring}
              className="cat-desc"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {cat.desc}
            </motion.p>
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {!compact && (
            <motion.p
              className="tap-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0.5, 1] }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ delay: 1, duration: 1.2 }}
            >
              Toca para votar
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {compact && (
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.15 }}>
            <NameGrid teams={teams} selected={selected} onSelect={onSelect} groupId={cat.id} />
          </motion.div>
        )}
      </AnimatePresence>

      <footer className={`bar${compact ? '' : ' bar-hidden'}`}>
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
