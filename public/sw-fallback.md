# SW fallback — AlertaViva

`vite-plugin-pwa` (Workbox) genera el service worker en build. No hay `sw.js` estático en `public/`.

## Comportamiento actual (`vite.config.ts`)

- `registerType: 'autoUpdate'`
- `manifest: false` → se usa `public/manifest.webmanifest`
- `navigateFallback: '/index.html'` (SPA offline)
- Caché runtime: Open-Meteo + Google Fonts
- `includeAssets`: `icons/alertaviva.svg`, `icons/apple-touch-icon.png`

## Registro en la app

Usar `src/pwa/register.ts` (`registerAlertaVivaSW` → `virtual:pwa-register`).

Si el registro es manual, conviene `injectRegister: null|false` en VitePWA para no registrar dos veces (ver `CURSOR_HANDOFF.md` § PWA).

## Offline / sin plugin

Sin build PWA, la app sigue siendo web normal; el manifest e iconos en `public/` siguen sirviendo para “Añadir a inicio” en algunos navegadores, pero sin precache Workbox.
