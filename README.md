# VANTORE CAR STUDIO · Landing

React + TypeScript + Tailwind + Motion.

- Datos editables (teléfono, horarios, servicios, proyectos, garantía): `src/config/`
- Desarrollo: `npm install` y `npm run dev`
- Producción: `npm run build` (genera `dist/`)

## Publicación en Cloudflare
Workers con archivos estáticos (`wrangler.jsonc`).
Build command: `npm run build` · Deploy command: `npx wrangler deploy`
