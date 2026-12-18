import { motion } from 'motion/react'
import Logo from './Logo'
import Title from './Title'

export default function Closed() {
  return (
    <section className="screen intro">
      <Logo size={150} />
      <div className="intro-text">
        <Title text="Votación cerrada" className="title sm" delay={0.3} />
        <motion.p className="lead" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          Atentos a la pantalla: ya vienen los ganadores.
        </motion.p>
      </div>
    </section>
  )
}
