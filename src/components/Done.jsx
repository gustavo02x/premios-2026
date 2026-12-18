import { useState } from 'react'
import { motion } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import Logo from './Logo'
import Confetti from './Confetti'
import Title from './Title'

export default function Done({ testMode, onReset, fresh }) {
  const [burst, setBurst] = useState(fresh ? 1 : 0)
  return (
    <section className="screen intro done">
      {burst > 0 && <Confetti burst={burst} />}
      <button type="button" className="trophy-btn" onClick={() => setBurst((b) => b + 1)} aria-label="Lanzar confeti">
        <Logo size={160} />
      </button>
      <div className="intro-text">
        <Title text={fresh ? '¡Gracias por votar!' : 'Ya votaste'} className="title sm" delay={0.3} />
        <motion.p className="lead" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          Los ganadores se revelan en la integración.
        </motion.p>
        {testMode && (
          <motion.button
            type="button"
            className="btn-ghost test"
            onClick={onReset}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
          >
            <RotateCcw size={16} /> Votar de nuevo (modo prueba)
          </motion.button>
        )}
      </div>
    </section>
  )
}
