/**
 * PEIN Awards 2026: "base de datos" de votos anónimos en Google Sheets.
 *
 * Cómo instalarlo (5 minutos):
 * 1. Crea una hoja nueva en sheets.google.com (ponle "Votos Premios 2026").
 * 2. Menú Extensiones → Apps Script. Borra lo que haya y pega TODO este archivo.
 * 3. Cambia el PIN de abajo por uno tuyo. Guarda (ícono de disquete).
 * 4. Implementar → Nueva implementación → tipo "Aplicación web".
 *      Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario.
 * 5. Autoriza los permisos y copia la URL que termina en /exec.
 */
const PIN = '2026'; // 👉 cámbialo por tu PIN de administrador
const SHEET_NAME = 'Votos';
const CATS = ['innovacion', 'colaboracion', 'coraje', 'pasion', 'humor', 'lechucero', 'integraciones'];

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'results') {
    if (p.pin !== PIN) return json_({ ok: false, error: 'pin' });
    return json_({ ok: true, open: isOpen_(), rows: readRows_() });
  }
  return json_({ ok: true, open: isOpen_(), count: readRows_().length });
}

function doPost(e) {
  let body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json_({ ok: false, error: 'json' }); }

  if (body.action === 'setOpen' || body.action === 'reset') {
    if (body.pin !== PIN) return json_({ ok: false, error: 'pin' });
    if (body.action === 'setOpen') {
      PropertiesService.getScriptProperties().setProperty('open', body.open ? 'yes' : 'no');
      return json_({ ok: true, open: isOpen_() });
    }
    const sh = sheet_();
    if (sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
    return json_({ ok: true });
  }

  // Voto
  if (!isOpen_()) return json_({ ok: false, error: 'closed' });
  // Código anónimo del celular: no identifica a la persona, solo evita votos duplicados.
  const id = clean_(body.id);
  const votes = body.votes || {};
  if (!id) return json_({ ok: false, error: 'id' });

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = sheet_();
    const row = [new Date(), id].concat(CATS.map(function (c) { return clean_(votes[c]); }));
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues() : [];
    const i = ids.findIndex(function (r) { return String(r[0]) === id; });
    // Si votan de nuevo desde el mismo celular, se reemplaza el voto anterior.
    if (i >= 0) sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

function isOpen_() {
  return PropertiesService.getScriptProperties().getProperty('open') !== 'no';
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Fecha', 'Código anónimo'].concat(CATS));
    sh.setFrozenRows(1);
  }
  return sh;
}

function readRows_() {
  const sh = sheet_();
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, CATS.length + 2).getValues().map(function (r) {
    const votes = {};
    CATS.forEach(function (c, i) { votes[c] = String(r[i + 2] || '').replace(/^'/, ''); });
    return { votes: votes };
  });
}

// Texto corto y sin fórmulas (evita que alguien escriba "=..." en la hoja).
function clean_(v) {
  const s = String(v == null ? '' : v).trim().slice(0, 60);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
