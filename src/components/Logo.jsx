import { motion, useReducedMotion } from 'motion/react'
import logo from '../assets/logo.webp'

// Logo del equipo: entra con resorte, flota y un brillo lo recorre.
export default function Logo({ size = 180, delay = 0 }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="logo"
      style={{ width: size }}
      initial={{ opacity: 0, y: 40, scale: 0.7, rotate: -8 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 90, damping: 13, delay }}
    >
      <motion.div
        className="logo-halo"
        animate={reduce ? {} : { opacity: [0.5, 0.9, 0.5], scale: [0.95, 1.06, 0.95] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="logo-art"
        animate={reduce ? {} : { y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <img src={logo} alt="Logo del equipo" draggable="false" />
        {!reduce && (
          <span className="logo-shine" style={{ WebkitMaskImage: `url(${logo})`, maskImage: `url(${logo})` }}>
            <motion.span
              initial={{ x: '-120%' }}
              animate={{ x: '220%' }}
              transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut', delay: delay + 0.9 }}
            />
          </span>
        )}
      </motion.div>
      <div className="logo-floor" />
    </motion.div>
  )
}
