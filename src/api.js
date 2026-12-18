// Conexión con la "base de datos" de votos (Google Sheets + Apps Script).
// Sin VITE_VOTES_ENDPOINT la web funciona en MODO PRUEBA: guarda todo en este navegador.
export const ENDPOINT = import.meta.env.VITE_VOTES_ENDPOINT || ''
export const TEST_MODE = !ENDPOINT
export const TEST_PIN = '2026'

const DRAFT_KEY = 'premios2026:draft'
const VOTED_KEY = 'premios2026:voted'
const DB_KEY = 'premios2026:testdb'
const DEVICE_KEY = 'premios2026:device'

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* sin almacenamiento */ } },
  del(k) { try { localStorage.removeItem(k) } catch { /* sin almacenamiento */ } },
}

export const loadDraft = () => store.get(DRAFT_KEY)
export const saveDraft = (d) => store.set(DRAFT_KEY, d)
export const hasVoted = () => !!store.get(VOTED_KEY)
export const resetAll = () => { store.del(DRAFT_KEY); store.del(VOTED_KEY) }

// ---------- Modo prueba: una "hoja" falsa en localStorage ----------
const testDb = {
  load: () => store.get(DB_KEY) || { open: true, rows: [] },
  save: (d) => store.set(DB_KEY, d),
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// ---------- Llamadas reales ----------
async function get(params) {
  const res = await fetch(`${ENDPOINT}?${new URLSearchParams(params)}`)
  if (!res.ok) throw new Error('net')
  return res.json()
}
async function post(body) {
  // text/plain evita el preflight CORS de Google Apps Script.
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error('net')
  return res.json()
}
const fail = (res) => {
  const e = new Error(res.error || 'error')
  e.code = res.error
  throw e
}

/** Estado público: si la votación está abierta y cuántos votaron. */
export async function getStatus() {
  if (TEST_MODE) {
    const d = testDb.load()
    return { ok: true, open: d.open, count: d.rows.length }
  }
  return get({ action: 'status' })
}

/** Resultados completos (solo admin, con PIN). */
export async function getResults(pin) {
  if (TEST_MODE) {
    await wait(250)
    if (pin !== TEST_PIN) return { ok: false, error: 'pin' }
    const d = testDb.load()
    return { ok: true, open: d.open, rows: d.rows }
  }
  return get({ action: 'results', pin })
}

export async function setOpen(pin, open) {
  if (TEST_MODE) {
    const d = testDb.load()
    testDb.save({ ...d, open })
    return { ok: true, open }
  }
  const res = await post({ action: 'setOpen', pin, open })
  return res.ok ? res : fail(res)
}

export async function resetVotes(pin) {
  if (TEST_MODE) {
    testDb.save({ ...testDb.load(), rows: [] })
    return { ok: true }
  }
  const res = await post({ action: 'reset', pin })
  return res.ok ? res : fail(res)
}

// Código anónimo de este celular: si alguien vuelve a votar desde el mismo
// dispositivo, se reemplaza su voto anterior en lugar de sumar otro.
function deviceId() {
  let id = store.get(DEVICE_KEY)
  if (!id) {
    id = (crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`).replace(/-/g, '').slice(0, 16)
    store.set(DEVICE_KEY, id)
  }
  return id
}

export async function submitVotes({ votes }) {
  const id = deviceId()
  let res
  if (TEST_MODE) {
    await wait(1000)
    const d = testDb.load()
    if (!d.open) res = { ok: false, error: 'closed' }
    else {
      const rows = d.rows.filter((r) => r.id !== id)
      testDb.save({ ...d, rows: [...rows, { id, votes }] })
      res = { ok: true }
    }
  } else {
    res = await post({ action: 'vote', id, votes })
  }
  if (!res.ok) fail(res)
  store.set(VOTED_KEY, { at: new Date().toISOString() })
  store.del(DRAFT_KEY)
}

/** Solo modo prueba: llena la hoja falsa con votos al azar para ver el panel y la ceremonia. */
export function seedDemo(names, cats) {
  const pick = (pool) => {
    // algunos nombres "favoritos" para que haya ganadores claros
    const fav = pool.slice(0, 6)
    return Math.random() < 0.55 ? fav[Math.floor(Math.random() * fav.length)] : pool[Math.floor(Math.random() * pool.length)]
  }
  const rows = Array.from({ length: Math.max(1, names.length - 6) }, (_, i) => ({
    id: `demo${i}`,
    votes: Object.fromEntries(cats.map((c) => [c.id, pick([...names].sort(() => Math.random() - 0.5))])),
  }))
  testDb.save({ ...testDb.load(), rows })
}
