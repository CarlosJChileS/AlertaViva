# Codex · AlertaViva

- **Producción:** [alertaviva.vercel.app](https://alertaviva.vercel.app). Vercel conectado a GitHub y despliegue automático desde `main`.
- **Supabase:** migraciones 00000 a 00006 aplicadas al proyecto dedicado. Pruebas remotas en ámbito público y demo aprobaron reportes y coordenadas aproximadas, corroboración, moderación, Realtime, Storage privado y asistencia. Prueba administrativa de roles y auditoría aprobada. Las tres cuentas privadas de demostración permanecen disponibles.
- **Navegador:** Playwright verificó navegación móvil, persistencia al recargar y el flujo ciudadano, testigo y moderador contra la URL pública. La PWA registra el service worker, carga iconos y permite navegar al mapa y al perfil sin conexión después de la primera visita.
- **Fuentes:** Open-Meteo, canal CAP del INAMHI y lluvias CZ4 verificados en producción. La capa GeoJSON respondió para una consulta acotada cerca de Babahoyo y puede agotar el tiempo de espera en otras áreas.
- **Registro público:** la verificación por correo se mantiene activa. Falta configurar un SMTP que envíe a direcciones externas al equipo.
- **Ubicaciones:** los archivos de configuración y tipos están registrados. Los archivos locales con credenciales y artefactos de pruebas están ignorados.
