# PEIN Awards 2026: web de votación anónima

## Cómo correrla
```
npm install
npm run dev      # abre la web en modo desarrollo
npm run build    # genera dist/index.html (un solo archivo, listo para subir)
```

## Qué editar
- **Nombres del equipo:** `src/data.js`, lista `NAMES`.
- **Categorías y descripciones:** `src/data.js`, lista `CATEGORIES`.
- **Segunda ronda (finalistas):** en cada categoría, cambia `nominees: null` por `nominees: ['Ana', 'Luis', 'Carla']`.
- **Dónde se guardan los votos:** variable `VITE_VOTES_ENDPOINT` (por ejemplo, la URL de un Google Apps Script).
  Sin ella, la web está en modo prueba: simula el envío y no guarda nada.

## Pantallas
- **Votación** (`/`): la que se abre con el QR.
- **Pantalla para proyectar** (`#pantalla`): QR grande y contador en vivo.
- **Panel del administrador** (`#admin`): resultados acumulados con PIN, cerrar o reabrir la votación y revelar ganadores.

## Guardar los votos (Google Sheets)
Sigue las instrucciones al inicio de `apps-script/Code.gs` y luego compila con la URL:
```
VITE_VOTES_ENDPOINT="https://script.google.com/macros/s/XXXX/exec" npm run build
```

## Probar sin Google
`node mock/server.mjs` levanta un servidor local que imita al Apps Script (PIN 2026).
