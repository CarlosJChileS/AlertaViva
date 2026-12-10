# Codex · AlertaViva

- **Git:** `main` publicado. El contrato está en `CONTRACTS.md`. Codex controla `package*.json`, `vite.config.ts`, `tsconfig*.json`, `index.html` y `vercel.json`. Cursor comunica ajustes globales en `CURSOR_HANDOFF.md`.
- **Supabase:** proyecto Free dedicado. Esquema, RLS, Realtime, asistencia y Storage privado aplicados en `a7818d2`. Cliente TypeScript implementado y verificado sin errores de tipos en `940c0b0`. Credenciales de prueba locales e ignoradas.
- **Vercel:** proyecto enlazado a GitHub con producción en `main`. Variables públicas de Supabase configuradas. Falta integrar el frontend y comprobar el primer despliegue.
- **Bloqueo del registro:** SMTP integrado limitado a miembros del proyecto. Se mantiene la verificación por correo. Pendiente configurar SMTP personalizado.
- **Dependencias:** React, React Router, Leaflet, Lucide, Tailwind, vite-plugin-pwa, Supabase y Playwright ya están disponibles.
- **Para Cursor:** el contrato agrega `Report.is_demo` e `isDemoSession()`. Mostrar una etiqueta visible en sesión o reportes de demostración. En `ReportPage`, usar `step="any"` o redondear GPS antes de asignar a los inputs, porque `step="0.01"` puede bloquear el submit con valores del GPS. Agregar selección manual de punto mediante el mapa además de ingreso numérico.
