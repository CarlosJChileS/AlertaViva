# Codex · AlertaViva

- **Producción:** [alertaviva.vercel.app](https://alertaviva.vercel.app). Vercel conectado a GitHub y despliegue automático desde `main`.
- **Supabase:** migraciones 00000 a 00006 aplicadas al proyecto dedicado. Pruebas remotas en ámbito público y demo aprobaron reportes y coordenadas aproximadas, corroboración, moderación, Realtime, Storage privado y asistencia. Prueba administrativa de roles y auditoría aprobada. Las tres cuentas privadas de demostración permanecen disponibles.
- **Navegador:** Playwright verificó navegación móvil, persistencia al recargar y el flujo ciudadano, testigo y moderador contra la URL pública. La PWA registra el service worker, carga iconos y permite navegar al mapa y al perfil sin conexión después de la primera visita.
- **Fuentes:** Open-Meteo ofrece probabilidad y acumulado diario. La capa continental usa cartografía oficial del MAG de 2024, con una vista general local y teselas WMS a mayor zoom. La API de lluvias consulta CZ4 y usa estaciones del INAMHI cuando CZ4 no responde. El visor distingue ambos orígenes.
- **Noticias:** el escaneo RSS de Supabase corre cada 30 minutos. Los candidatos requieren revisión editorial. Los cambios en `published_news` actualizan la sección Noticias y el mapa mediante Realtime.
- **Registro público:** la verificación por correo se mantiene activa. Falta configurar un SMTP que envíe a direcciones externas al equipo.
- **Ubicaciones:** los archivos de configuración y tipos están registrados. Los archivos locales con credenciales y artefactos de pruebas están ignorados.
