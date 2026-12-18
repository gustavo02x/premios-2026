import { CATEGORIES, NAMES } from '../data'

/** Cuenta votos por categoría: ranking, ganadores (empates incluidos) y nominados (top 3). */
export function tally(rows) {
  return CATEGORIES.map((cat) => {
    const counts = {}
    for (const r of rows) {
      const n = r.votes?.[cat.id]
      if (n) counts[n] = (counts[n] || 0) + 1
    }
    const ranking = Object.entries(counts)
      .map(([name, votes]) => ({ name, votes }))
      .sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name, 'es'))
    const top = ranking[0]?.votes || 0
    const winners = top ? ranking.filter((x) => x.votes === top) : []
    // Los nominados se muestran en orden alfabético para no delatar al ganador.
    const nominees = ranking
      .slice(0, Math.max(3, winners.length))
      .map((x) => x.name)
      .sort((a, b) => a.localeCompare(b, 'es'))
    const total = ranking.reduce((s, x) => s + x.votes, 0)
    return { cat, ranking, winners, nominees, total }
  })
}

export function missingVoters(rows) {
  const voted = new Set(rows.map((r) => r.voter))
  return NAMES.filter((n) => !voted.has(n))
}
