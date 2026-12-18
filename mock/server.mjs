// Servidor local que imita al Apps Script, solo para pruebas: node mock/server.mjs
import http from 'node:http'
const PIN = '2026'
let open = true
let rows = []
const send = (res, o) => { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify(o)) }
http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x')
  if (req.method === 'GET') {
    if (url.searchParams.get('action') === 'results') {
      return send(res, url.searchParams.get('pin') === PIN ? { ok: true, open, rows } : { ok: false, error: 'pin' })
    }
    return send(res, { ok: true, open, count: rows.length })
  }
  let raw = ''
  req.on('data', (c) => (raw += c))
  req.on('end', () => {
    const b = JSON.parse(raw || '{}')
    if (b.action === 'setOpen' || b.action === 'reset') {
      if (b.pin !== PIN) return send(res, { ok: false, error: 'pin' })
      if (b.action === 'setOpen') open = !!b.open
      else rows = []
      return send(res, { ok: true, open })
    }
    if (!open) return send(res, { ok: false, error: 'closed' })
    rows = rows.filter((r) => r.voter !== b.voter).concat({ voter: b.voter, votes: b.votes })
    send(res, { ok: true })
  })
}).listen(8787, () => console.log('mock on 8787'))
