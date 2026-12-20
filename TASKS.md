# AlertaViva

- **Voluntariado:** directorio nacional, publicación y edición de grupos, control de cupos, inscripción y salida. Los grupos de demostración están aislados del directorio público.

- **Mapa de Ecuador:** vista general de las 24 provincias con iconos de avisos, vías y ayuda, límites seleccionables y sombreado de impacto opcional. Al cambiar de provincia se restablecen los filtros y se muestran también las referencias viales de esa provincia.
- **Cobertura nacional:** selector de 24 provincias para mapas, refugios, acopios, servicios, solicitudes, noticias, vías y reportes. El directorio de alojamientos completa el corte SNGR 153 con referencias provinciales cuando falta una ubicación confirmada.
- **Mapa vial:** vista de vías y puentes, con acceso a avisos agrupados por provincia y a fichas de cada tramo.
- **Lectura del mapa por escala:** Inicio y Mapa agrupan avisos cercanos según el zoom. Cada grupo permite acercarse o consultar sus fichas sin desplazar los marcadores de sus coordenadas.
- **Vista por cantones de Manabí:** Inicio carga los límites cantonales junto con vías, inundaciones y refugios. Al seleccionar un cantón, el mapa encuadra sus límites y muestra las calles bajo un contorno transparente. Los iconos que se pisan comparten un grupo con fichas accesibles sin acercar y las fuentes en línea se vuelven a consultar cada hora.
- **Vista por ciudad o cantón:** Inicio muestra iconos individuales y filtros por tema, con fichas de cada punto en una lista que no requiere zoom. Incluye ciudades de referencia provinciales y localidades con datos en AlertaViva.
- **Vista enfocada en Mapa:** al centrar en Manabí o usar la ubicación, el mapa muestra un resumen por tema y fichas accesibles sin zoom. La vista de ubicación filtra a 15 km.
- **Impacto provincial y geovisores:** Inicio abre centrado en Manabí. La vista nacional muestra límites provinciales y cifras del último SitRep validado con todos los totales, y al acercarse recupera el detalle local. Fuentes oficiales reúne el Registro Social, la Prefectura, el INEC y otros geovisores y muestra población censal por provincia y cantón de Manabí.
- **Resumen de Manabí en Inicio:** se dibuja el contorno provincial y se muestran las fichas recientes. Los marcadores y el mapa de calor se activan desde controles independientes.
- **Cantones de Manabí:** el mapa muestra los 22 límites cantonales de referencia. Tocar un cantón o elegirlo en el selector abre su ficha de avisos, vías y refugios. El Censo 2022 se consulta desde Fuentes oficiales.

- **Supabase:** migraciones aplicadas. Pruebas remotas en ámbitos público y de demostración aprobadas, incluidas RLS, Realtime, Storage y roles.
- **Interfaz:** mapa, reportes, ayuda, moderación y PWA integrados. Compilación y pruebas funcionales de navegador aprobadas.
- **Manabí:** mapa e inicio adaptados a móvil y escritorio, con desbordamientos fechados, vigilancia fluvial, susceptibilidad oficial y trazados viales de referencia. El panel de ayuda muestra necesidades documentadas e insumos anunciados por los centros de acopio.
- **Directorio de ayuda:** búsqueda por insumo o lugar, filtro de acopios y alojamientos, y enlace directo al punto en el mapa.
- **Inundaciones del 18–19 de diciembre:** noticias y marcadores con fuentes, actualización de alojamientos de Manta, San Vicente, Sucre y Montecristi, y acopio documentado en Los Esteros.
- **Inicio de emergencias:** mapa de Manabí, accesos directos a refugios, necesidades y acopios, y últimas actualizaciones. El directorio distingue refugios documentados de los avisos comunitarios por confirmar.
- **Iglesias de Manta:** revisión pública del 19 de diciembre. Recepción e insumos de las tres iglesias pendientes de confirmar. El directorio enlaza los albergues documentados de Urbirríos y Réplica Manta.
- **Mapa de Ecuador:** vista general de las 24 provincias con iconos de avisos, vías y ayuda, límites seleccionables y sombreado de impacto opcional. Al cambiar de provincia se restablecen los filtros y se muestran también las referencias viales de esa provincia.
- **Cobertura nacional:** selector de 24 provincias, pronósticos por ciudad de referencia, filtros de noticias y reportes, y candidatos de todo Ecuador para revisión editorial. El directorio incluye alojamientos documentados de Manabí, Los Ríos y Loja.
- **Actualización y PWA:** reconexión y consulta horaria de fuentes y datos cuando la app está abierta, alertas INAMHI cada cinco minutos y escaneo RSS cada 30 minutos. La app indica la fecha de la última consulta disponible sin conexión.
- **Pronóstico y capas nacionales:** cada día muestra la probabilidad máxima de lluvia y los milímetros previstos. El mapa usa la susceptibilidad continental oficial del MAG y muestra observaciones de estaciones INAMHI cuando CZ4 no responde.
- **Apoyo comunitario:** directorio filtrable de convocatorias de diciembre en Manta y Montecristi. Los avisos conservan los horarios anunciados y se marcan por confirmar.
- **Coordinación en el mapa:** las solicitudes con insumos identificados muestran centros de acopio compatibles según su convocatoria y cobertura territorial, con enlaces a las fichas de cada centro.
- **Seguimiento territorial:** fichas por comunidad con necesidades y asistencia documentada, y capa de concentración de reportes en Inicio y Mapa.
- **Accesos difíciles:** el selector prioriza sectores con aislamiento o acceso difícil reportado, con fuentes por comunidad y coincidencias de acopio por insumo.
- **Noticias:** `news-scan` consulta fuentes RSS cada 30 minutos, cuenta con un respaldo para los canales oficiales de la SNGR y guarda candidatos nacionales deduplicados en `alertaviva_private.news_scan_inbox` para revisión editorial.
- **Edición de noticias:** Gestión permite a moderadores y administradores del entorno público revisar candidatos y publicar registros geolocalizados. Noticias también está en la navegación móvil y en los accesos de la PWA.
- **Publicación de noticias:** los cambios editoriales en noticias públicas invalidan la consulta mediante Supabase Realtime.
- **Fuentes oficiales:** el directorio en `/fuentes-oficiales` reúne portales nacionales y municipales. El escáner RSS incorpora ECU 911, MIT, Salud, Desarrollo Humano, CNEL, INAMHI y los municipios de Manta y Guayaquil.
- **Lectura de noticias:** las publicaciones filtradas se muestran en bloques de 12. Los balances provinciales enlazan a su fuente y al mapa de la provincia.
- **Seguimiento de incidentes:** Noticias y el mapa muestran estado, fecha y fuente cuando existe documentación del desenlace. Los casos sin una actualización registrada quedan pendientes de confirmación.
- **Actualizaciones de incidentes:** el escáner RSS identifica candidatos sobre recuperación. Gestión puede publicar seguimientos con fecha, fuente, acciones y pendientes. La app consulta los seguimientos cada hora.
- **Vías y refugios en Ecuador:** la consulta horaria muestra el último parte enlazado por el MIT y extrae activos y cierres del SitRep de la SNGR cuando el formato y los totales se verifican. El mapa mantiene referencias provinciales para alojamientos sin coordenadas confirmadas y marca los estados viales revisados.
- **Entrega:** [Vercel](https://alertaviva.vercel.app) publica automáticamente desde `main`. Pendiente configurar SMTP para el registro público.
