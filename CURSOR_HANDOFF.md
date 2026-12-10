# CURSOR_HANDOFF — AlertaViva

Actualizado: 2026-12-10 (inicio sesión Cursor)

## Rol
Cursor: UX/UI, mobile-first, responsive, componentes, PWA, Open-Meteo, validación APIs Ecuador, estados UI, a11y.
Codex: `src/lib/`, `supabase/`, auth/RLS/realtime, modelo, despliegue.

## Rama
`cursor/ui-pwa-apis` (sin commits previos en main; worktree no viable aún).

## Tareas en ejecución
- [ ] Scaffold Vite + React + TypeScript + router
- [ ] UI ciudadana mobile-first (rutas del contrato)
- [ ] PWA (manifest, iconos, service worker)
- [ ] Open-Meteo weather
- [ ] Validación APIs gubernamentales Ecuador
- [ ] Estados loading / error / empty / offline
- [ ] Pruebas visuales / a11y básicas

## Archivos bajo responsabilidad Cursor
- `src/App.tsx`, `src/main.tsx`, `src/pages/**`, `src/components/**`
- `src/integrations/**`, `src/styles/**`
- `public/**` (manifest, iconos, SW assets)
- `vite.config.ts`, `index.html`, `tsconfig*.json` (prep frontend)
- `CURSOR_HANDOFF.md`

## No tocar (Codex)
- `supabase/**` (migraciones, RLS, config)
- Auth/RLS/Realtime reales (consumir vía `src/lib/alertaviva.ts`)
- Merge final / deploy

## Stub temporal
Si `src/lib/alertaviva.ts` no existe aún, Cursor deja un stub tipado compatible con el contrato para que compile el frontend. **Codex debe reemplazarlo** con la implementación real.

## Dependencias necesarias (pedir a Codex / instalar con acuerdo)
Ver sección actualizada al cerrar scaffold.

## Funcionalidades completadas
_(ninguna aún)_

## Archivos modificados
- `CURSOR_HANDOFF.md` (este archivo)

## Instrucciones de integración
1. Asegurar `src/lib/alertaviva.ts` exporta la interfaz del contrato.
2. Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. `npm run dev` / `npm run build` tras instalar deps frontend.

## Pruebas ejecutadas
_(pendiente)_

## Errores / bloqueos
- No existen `AGENTS.md` ni `TASKS.md` en el repo.
- Repo sin commits: no se pudo crear git worktree aislado.
- `src/` vacío al iniciar; Codex aún no entregó `src/lib/alertaviva.ts`.
