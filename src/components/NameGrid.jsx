import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Check, Search } from 'lucide-react'

const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

const list = { show: { transition: { staggerChildren: 0.025, delayChildren: 0.1 } } }
const item = {
  hidden: { opacity: 0, y: 18, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 260, damping: 22 } },
}
const ALL = 'Todos'

// Nombres agrupados por equipo. Toca una tarjeta para elegir: el marco dorado "viaja" a la elegida.
export default function NameGrid({ teams, selected, onSelect, groupId }) {
  const [q, setQ] = useState('')
  const [team, setTeam] = useState(ALL)

  const shown = useMemo(
    () =>
      teams
        .filter((t) => team === ALL || t.name === team)
        .map((t) => ({ ...t, members: t.members.filter((n) => norm(n).includes(norm(q))) }))
        .filter((t) => t.members.length),
    [teams, team, q],
  )
  const total = teams.reduce((s, t) => s + t.members.length, 0)

  return (
    <div className="names">
      <div className="filters">
        {total > 8 && (
          <label className="search">
            <Search size={18} aria-hidden="true" />
            <input
              id={`buscar-${groupId}`}
              type="search"
              placeholder="Buscar nombre"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              autoComplete="off"
            />
          </label>
        )}
        {teams.length > 1 && (
          <div className="chips" role="tablist" aria-label="Equipos">
            {[{ name: ALL }, ...teams].map(({ name, short }) => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={team === name}
                className={`chip${team === name ? ' on' : ''}`}
                onClick={() => setTeam(name)}
              >
                {team === name && (
                  <motion.span layoutId={`chip-${groupId}`} className="chip-sel" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                )}
                <span className="chip-text">{short || name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={team}
          className="teams"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
        >
          {shown.map((t) => (
            <section key={t.name} className="team">
              <h3 className="team-name">
                <span>{t.name}</span>
                <small>{t.members.length}</small>
              </h3>
              <motion.ul className="grid" variants={list} initial="hidden" animate="show" role="listbox" aria-label={t.name}>
                {t.members.map((n) => {
                  const on = n === selected
                  return (
                    <motion.li key={n} variants={item}>
                      <motion.button
                        type="button"
                        role="option"
                        aria-selected={on}
                        className={`card${on ? ' on' : ''}`}
                        onClick={() => onSelect(n)}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {on && (
                          <motion.span
                            layoutId={`sel-${groupId}`}
                            className="card-sel"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          />
                        )}
                        <span className="avatar">{initials(n)}</span>
                        <span className="card-name">{n}</span>
                        <AnimatePresence>
                          {on && (
                            <motion.span
                              className="tick"
                              initial={{ scale: 0, rotate: -90 }}
                              animate={{ scale: 1, rotate: 0 }}
                              exit={{ scale: 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                            >
                              <Check size={14} strokeWidth={3} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </motion.li>
                  )
                })}
              </motion.ul>
            </section>
          ))}
          {shown.length === 0 && <p className="empty">Nadie con ese nombre.</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
