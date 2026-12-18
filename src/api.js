// Dónde se envían los votos. Si VITE_VOTES_ENDPOINT está vacío, la web
// funciona en "modo prueba": simula el envío y no guarda nada en ningún servidor.
export const ENDPOINT = import.meta.env.VITE_VOTES_ENDPOINT || ''
export const TEST_MODE = !ENDPOINT

const DRAFT_KEY = 'premios2026:draft'
const VOTED_KEY = 'premios2026:voted'

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* sin almacenamiento */ } },
  del(k) { try { localStorage.removeItem(k) } catch { /* sin almacenamiento */ } },
}

export const loadDraft = () => store.get(DRAFT_KEY)
export const saveDraft = (d) => store.set(DRAFT_KEY, d)
export const hasVoted = () => !!store.get(VOTED_KEY)
export const resetAll = () => { store.del(DRAFT_KEY); store.del(VOTED_KEY) }

export async function submitVotes({ voter, votes }) {
  const payload = { voter, votes, sentAt: new Date().toISOString() }
  if (TEST_MODE) {
    await new Promise((r) => setTimeout(r, 1200))
  } else {
    // text/plain evita el preflight CORS (sirve para Google Apps Script).
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error('No se pudo enviar')
  }
  store.set(VOTED_KEY, { voter, at: payload.sentAt })
  store.del(DRAFT_KEY)
}
