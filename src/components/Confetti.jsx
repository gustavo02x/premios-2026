import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const COLORS = ['#f6e7bd', '#d6b066', '#b8904a', '#f4efe6', '#8c6628']

// Lluvia de papelitos dorados que sale del centro.
export default function Confetti({ count = 80, burst = 0 }) {
  const reduce = useReducedMotion()
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = Math.random() * Math.PI * 2
        const power = 140 + Math.random() * 260
        return {
          id: `${burst}-${i}`,
          x: Math.cos(angle) * power,
          y: Math.sin(angle) * power * 0.7 - 140,
          rot: (Math.random() - 0.5) * 900,
          w: 6 + Math.random() * 6,
          h: 10 + Math.random() * 10,
          color: COLORS[i % COLORS.length],
          dur: 2 + Math.random() * 1.4,
          round: Math.random() > 0.7,
        }
      }),
    [count, burst],
  )
  if (reduce) return null
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          style={{ width: p.w, height: p.round ? p.w : p.h, background: p.color, borderRadius: p.round ? '50%' : 2 }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.4 }}
          animate={{ x: [0, p.x, p.x * 1.1], y: [0, p.y, p.y + 420], rotate: p.rot, opacity: [1, 1, 0], scale: 1 }}
          transition={{ duration: p.dur, ease: [0.15, 0.7, 0.4, 1], times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  )
}
