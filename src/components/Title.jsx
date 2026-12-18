import { motion } from 'motion/react'

// Título que entra letra por letra.
export default function Title({ text, as = 'h1', className = '', delay = 0 }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      aria-label={text}
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.035, delayChildren: delay } } }}
    >
      {text.split(' ').map((word, wi) => (
        <span className="word" key={wi} aria-hidden="true">
          {[...word].map((ch, ci) => (
            <motion.span
              key={ci}
              className="ch"
              variants={{
                hidden: { opacity: 0, y: '0.6em', rotateX: -70 },
                show: { opacity: 1, y: 0, rotateX: 0, transition: { type: 'spring', stiffness: 220, damping: 18 } },
              }}
            >
              {ch}
            </motion.span>
          ))}
        </span>
      ))}
    </Tag>
  )
}
