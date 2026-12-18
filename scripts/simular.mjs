// Simula una votación real contra la hoja de Google, de a un voto cada pocos segundos.
//   node scripts/simular.mjs [cantidad=25] [segundos entre votos=4]
// Al terminar, borra todo desde el panel (#admin → "Borrar todos los votos").
import { readFileSync } from 'node:fs'
import { CATEGORIES, NAMES } from '../src/data.js'

const endpoint = readFileSync(new URL('../.env.production', import.meta.url), 'utf8').match(/VITE_VOTES_ENDPOINT=(\S+)/)[1]
const total = Number(process.argv[2] || 25)
const gap = Number(process.argv[3] || 4) * 1000

// Cada categoría tiene 3 "favoritos" al azar para que haya ganadores claros.
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5)
const favs = Object.fromEntries(CATEGORIES.map((c) => [c.id, shuffle(NAMES).slice(0, 3)]))
const pick = (id) => {
  const r = Math.random()
  if (r < 0.35) return favs[id][0]
  if (r < 0.55) return favs[id][1]
  if (r < 0.7) return favs[id][2]
  return NAMES[Math.floor(Math.random() * NAMES.length)]
}

for (let i = 1; i <= total; i++) {
  const votes = Object.fromEntries(CATEGORIES.map((c) => [c.id, pick(c.id)]))
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'vote', id: `simulado-${Date.now()}-${i}`, votes }),
  }).then((r) => r.json())
  console.log(`voto ${i}/${total}:`, res.ok ? 'ok' : res.error)
  if (!res.ok) break
  if (i < total) await new Promise((r) => setTimeout(r, gap))
}
