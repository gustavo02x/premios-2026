# Premios del Equipo 2026: web de votación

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

## Flujo
Inicio → ¿Quién eres? (tu nombre no aparece en tu votación) → 7 categorías → Resumen → Enviar → Gracias.
