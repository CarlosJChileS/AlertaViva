# Contrato AlertaViva

Cursor controla `src/App.tsx`, `src/components/`, `src/pages/`, `src/integrations/`, estilos y activos PWA. Codex controla `src/lib/`, `supabase/`, dependencias y despliegue. Cursor puede preparar `vite.config.ts` para PWA. Anotar cambios de dependencias en `CURSOR_HANDOFF.md`.

La entrada prevista es `src/main.tsx` con el componente por defecto de `./App` y `BrowserRouter` (si App ya incluye router, avisar). Rutas sugeridas: `/`, `/mapa`, `/reportar`, `/ayuda`, `/perfil`, `/gestion`.

`src/lib/alertaviva.ts` es la interfaz para React. Todas las operaciones async devuelven datos o lanzan un Error. La interfaz debe mostrar errores y habilitar feedback exitoso solo tras resolver la operación.

- `supabase`: cliente de Supabase o null si falta configuración.
- `getSession()`, `onAuthChange(callback)` (limpieza como retorno), `signIn(email,password)`, `signUp(email,password)` (devuelve sesión o null si requiere confirmar por correo), `signOut()`, `getProfile(userId)`.
- `listReports()`, `createReport(input)`, `listMyConfirmations()` (IDs), `confirmReport(reportId)`, `moderateReport(reportId,status)`, `subscribeReports(onChange,onStatus?)` (limpieza como retorno y resincro cuando se conecta).
- `Report`: id, user_id, category, description, country_code, region, city, latitude, longitude, severity, status, confirmation_count, created_at, updated_at.
- `ReportInput`: category, description, latitude, longitude, severity, country_code opcional (EC), region y city opcionales. Las coordenadas se redondean antes de publicar.
- Categorías: flood, flooded_street, river_overflow, blocked_road, affected_home, landslide, service_interruption, affected_animals.
- Gravedad: low, medium, high, critical. Estados: pending, corroborated, verified, resolved, rejected. Roles: citizen, moderator, admin.
- `listNeeds()`, `createNeed(input)`, `offerResources(needId,quantity)`, `listMyOffers()`, `recordDelivery(offerId,quantity)`, `subscribeNeeds(onChange,onStatus?)`. Campos y tipos de asistencia se confirmarán con la migración.

Usar datos reales. Distinguir carga, desconexión, error y listas vacías. Las acciones ciudadanas requieren sesión y gestión requiere rol autorizado. La base de datos también valida esos permisos.
