# Contratos de AlertaViva

Trabajar exclusivamente en `main`. Codex mantiene el repositorio completo. `CURSOR_HANDOFF.md` conserva la entrega inicial.

Noticias revisadas: `published_news.province` es generada por la base de datos. El RPC existente acepta `p_canton` con formato `cantón · provincia` para publicaciones nacionales. Las publicaciones históricas sin separador se atribuyen a Manabí.

`/api/cz4-rainfall` entrega observaciones regionales con fecha de consulta y cobertura parcial. `kind: 'cz4'` devuelve conteos agregados por celda. `kind: 'stations'` devuelve milímetros diarios medidos por estaciones del INAMHI cuando CZ4 no responde. Las publicaciones aprobadas se refrescan con eventos de `published_news`.

La entrada prevista es `src/main.tsx` con el componente por defecto de `./App` y `BrowserRouter` (si App ya incluye router, avisar). Rutas sugeridas: `/`, `/mapa`, `/reportar`, `/ayuda`, `/perfil`, `/gestion`.

`src/lib/alertaviva.ts` es la interfaz para React. Todas las operaciones async devuelven datos o lanzan un Error. La interfaz debe mostrar errores y habilitar feedback exitoso solo tras resolver la operación.

- `supabase`: cliente de Supabase o null si falta configuración.
- `getSession()`, `onAuthChange(callback)` (limpieza como retorno), `signIn(email,password)`, `signUp(email,password)` (devuelve sesión o null si requiere confirmar por correo), `signOut()`, `getProfile(userId)`.
- `setProfileRole(profileId,role)` requiere rol administrador y que la cuenta destino pertenezca al mismo entorno (público o demo). Devuelve el perfil actualizado.
- `listReports()`, `createReport(input)`, `listMyConfirmations()` (IDs), `confirmReport(reportId)`, `moderateReport(reportId,status)`, `subscribeReports(onChange,onStatus?)` (limpieza como retorno y resincro cuando se conecta).
- `Report`: id, user_id, category, description, country_code, region, city, latitude, longitude, severity, status, confirmation_count, is_demo, created_at, updated_at. Mostrar una etiqueta de demostración si `is_demo` es verdadero.
- `ReportInput`: category, description, latitude, longitude, severity, country_code opcional (EC), region y city opcionales. Las coordenadas se redondean antes de publicar.
- Categorías: flood, flooded_street, river_overflow, blocked_road, affected_home, landslide, service_interruption, affected_animals.
- Gravedad: low, medium, high, critical. Estados: pending, corroborated, verified, resolved, rejected. Roles: citizen, moderator, admin.
- `listNeeds()`, `createNeed(input)`, `offerResources(needId,quantity)`, `listMyOffers()`, `recordDelivery(offerId,quantity)`, `subscribeNeeds(onChange,onStatus?)`. `NeedInput`: category, description, quantity, unit, latitude, longitude y opcionalmente country_code, region, city. `Need` agrega id, user_id, status, committed_quantity, delivered_quantity, created_at, updated_at. Categorías: water, food, clothing, hygiene, shelter, transport, animal_aid. Estados: open, fulfilled, cancelled. `Offer`: id, request_id, user_id, quantity, delivered_quantity, created_at.
- `createReport(input)` devuelve el ID. `uploadReportImage(reportId,file)` adjunta una foto privada tras crear el reporte. `listReportImages(reportId)` devuelve URLs temporales para el autor y moderación.

`User` es la identidad UUID autenticada por Supabase. `Profile` es el perfil propio. `ReportConfirmation` tiene id, report_id, user_id y created_at. Se permite una corroboración por cuenta y reporte, excepto la del autor.

Las coordenadas WGS84 se expresan como latitud y longitud decimales. El cliente aproxima a dos decimales antes del envío y PostgreSQL reduce la precisión de los datos almacenados. La UI debe pedir un punto de referencia público.

Postgres Changes usa `report_activity` y `humanitarian_activity` para invalidar las consultas al cambiar reportes, corroboraciones, estados y asistencia. RLS separa las cuentas y datos de demostración del entorno público. `isDemoSession()` indica si la sesión autenticada pertenece a la demostración. Mostrar una etiqueta visible para esas sesiones. Las suscripciones se limpian al desmontar, consultan al conectarse y refrescan al recuperar la conexión. Mostrar errores comprensibles sin datos de cuenta ni detalles internos.

Usar datos reales. Distinguir carga, desconexión, error y listas vacías. Las acciones ciudadanas requieren sesión y gestión requiere rol autorizado. La base de datos también valida esos permisos.

Las categorías de puntos comunitarios `donation_center`, `community_shelter` y `aid_service` usan la moderación de reportes. Solo los puntos verificados se muestran públicamente. Solicitar una ubicación pública y evitar datos personales en la descripción.

`/api/ayuda-manta` devuelve el último aviso por sector aproximado de 220 m, con fecha y categorías de insumos. Usa la clave publicable `AYUDA_MANTA_PUBLISHABLE_KEY` solo en el servidor. El contrato público omite texto libre, contactos, identificadores de origen y coordenadas precisas. `/api/authority-bulletins` devuelve publicaciones oficiales con su organismo, enlace y fecha de origen; incluye los organismos no disponibles. Expone provincias identificadas, alcance nacional explícito y fechas de vigencia publicadas cuando están disponibles.
