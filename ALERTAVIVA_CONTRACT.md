# Contrato AlertaViva

Trabajar exclusivamente en `main`. Cursor controla `CURSOR_HANDOFF.md`, `src/App.tsx`, `src/components/`, `src/pages/`, `src/integrations/`, estilos y activos PWA. Codex controla `src/lib/`, `supabase/`, `package*.json`, configuraciones globales y despliegue. Cursor debe indicar cambios requeridos en dependencias o configuraciones globales (incluido `vite.config.ts`) en `CURSOR_HANDOFF.md` antes de modificarlos.

La entrada prevista es `src/main.tsx` con el componente por defecto de `./App` y `BrowserRouter` (si App ya incluye router, avisar). Rutas sugeridas: `/`, `/mapa`, `/reportar`, `/ayuda`, `/perfil`, `/gestion`.

`src/lib/alertaviva.ts` es la interfaz para React. Todas las operaciones async devuelven datos o lanzan un Error. La interfaz debe mostrar errores y habilitar feedback exitoso solo tras resolver la operación.

- `supabase`: cliente de Supabase o null si falta configuración.
- `getSession()`, `onAuthChange(callback)` (limpieza como retorno), `signIn(email,password)`, `signUp(email,password)` (devuelve sesión o null si requiere confirmar por correo), `signOut()`, `getProfile(userId)`.
- `listReports()`, `createReport(input)`, `listMyConfirmations()` (IDs), `confirmReport(reportId)`, `moderateReport(reportId,status)`, `subscribeReports(onChange,onStatus?)` (limpieza como retorno y resincro cuando se conecta).
- `Report`: id, user_id, category, description, country_code, region, city, latitude, longitude, severity, status, confirmation_count, created_at, updated_at.
- `ReportInput`: category, description, latitude, longitude, severity, country_code opcional (EC), region y city opcionales. Las coordenadas se redondean antes de publicar.
- Categorías: flood, flooded_street, river_overflow, blocked_road, affected_home, landslide, service_interruption, affected_animals.
- Gravedad: low, medium, high, critical. Estados: pending, corroborated, verified, resolved, rejected. Roles: citizen, moderator, admin.
- `listNeeds()`, `createNeed(input)`, `offerResources(needId,quantity)`, `listMyOffers()`, `recordDelivery(offerId,quantity)`, `subscribeNeeds(onChange,onStatus?)`. `NeedInput`: category, description, quantity, unit, latitude, longitude y opcionalmente country_code, region, city. `Need` agrega id, user_id, status, committed_quantity, delivered_quantity, created_at, updated_at. Categorías: water, food, clothing, hygiene, shelter, transport, animal_aid. Estados: open, fulfilled, cancelled. `Offer`: id, request_id, user_id, quantity, delivered_quantity, created_at.
- `createReport(input)` devuelve el ID. `uploadReportImage(reportId,file)` adjunta una foto privada tras crear el reporte. `listReportImages(reportId)` devuelve URLs temporales para el autor y moderación.

Usar datos reales. Distinguir carga, desconexión, error y listas vacías. Las acciones ciudadanas requieren sesión y gestión requiere rol autorizado. La base de datos también valida esos permisos.
