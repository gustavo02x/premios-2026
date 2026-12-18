import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'

// Fondo de gala: reflectores que se mecen y polvo dorado que sube.
export default function Background() {
  const reduce = useReducedMotion()
  const dust = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 2 + Math.random() * 3,
        delay: Math.random() * 12,
        dur: 10 + Math.random() * 14,
        drift: (Math.random() - 0.5) * 80,
      })),
    [],
  )

  return (
    <div className="bg" aria-hidden="true">
      <div className="bg-glow" />
      {!reduce && (
        <>
          <motion.div
            className="beam beam-l"
            animate={{ rotate: [18, 6, 18] }}
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="beam beam-r"
            animate={{ rotate: [-18, -6, -18] }}
            transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          />
          {dust.map((d) => (
            <motion.span
              key={d.id}
              className="dust"
              style={{ left: `${d.left}%`, width: d.size, height: d.size }}
              initial={{ y: '105vh', opacity: 0 }}
              animate={{ y: '-10vh', x: d.drift, opacity: [0, 0.9, 0.9, 0] }}
              transition={{ duration: d.dur, delay: d.delay, repeat: Infinity, ease: 'linear' }}
            />
          ))}
        </>
      )}
      <div className="bg-vignette" />
    </div>
  )
}
