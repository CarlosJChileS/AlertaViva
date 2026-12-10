# AlertaViva

Información que protege. Comunidades que responden.

AlertaViva conecta reportes ciudadanos, corroboración comunitaria y asistencia ante inundaciones. Comienza en Ecuador y utiliza React, Leaflet, OpenStreetMap y Supabase.

[Abrir AlertaViva](https://alertaviva.vercel.app)

El [mapa](https://alertaviva.vercel.app/mapa) abre en Manabí y permite explorar otras zonas. La capa de noticias incluye el lugar aproximado, la fecha y la fuente de cada afectación. La susceptibilidad a inundaciones se consulta en una capa oficial separada. Verifica el estado de las vías con la autoridad antes de viajar.

## Desarrollo

1. Usa Node.js 24 o posterior y ejecuta `npm ci`.
2. Copia `.env.example` a `.env.local` y configura la URL y clave **publicable** del proyecto Supabase.
3. Para un proyecto Supabase nuevo, enlázalo con la CLI y aplica `supabase/migrations/` en orden. Mantén la confirmación por correo activa y configura [SMTP personalizado](https://supabase.com/docs/guides/auth/auth-smtp) para el registro público.
4. Ejecuta `npm run dev`. Usa `npm run typecheck` y `npm run build` para validar el cambio.

## Pruebas

- `npm run test -- tests/smoke.spec.ts` comprueba navegación pública y ancho móvil.
- `npm run test -- tests/core-flow.spec.ts --project=chromium` usa tres sesiones reales. Requiere las credenciales de demostración en `.env.test.local` o en las variables `ALERTAVIVA_TEST_{AUTHOR,WITNESS,MODERATOR}_{EMAIL,PASSWORD}`. Usa `PLAYWRIGHT_BASE_URL` para apuntar a Vercel.
- `node --env-file=.env.local supabase/tests/hosted-smoke.mjs --demo` valida operaciones y permisos contra el proyecto Supabase. Requiere una sesión autorizada en la CLI y las tres cuentas privadas. Ejecuta sin `--demo` únicamente en un proyecto de pruebas donde se puedan crear registros visibles durante la prueba.

El registro de ciudadanos externos requiere configurar SMTP. Las cuentas de demostración usan un entorno privado dentro de la misma base de datos. La capa oficial de susceptibilidad puede tardar o no responder según el área consultada.

## Demostración (tres minutos)

Usa las tres cuentas privadas de demostración en sesiones separadas. Inicia como ciudadano A y publica un ejercicio claramente identificado. En el mapa del ciudadano B, observa cómo aparece y corrobóralo. Como moderador, cambia su estado a verificado y comprueba el cambio en las otras sesiones. La base de datos separa estos ejercicios de los registros públicos.

Para colaborar revisa [AGENTS.md](./AGENTS.md), [CONTRACTS.md](./CONTRACTS.md) y los handoffs.

> AlertaViva es una plataforma independiente de información y participación ciudadana. No sustituye los sistemas oficiales de emergencia. Los reportes ciudadanos pueden contener información no verificada y los pronósticos están sujetos a incertidumbre. Ante una emergencia en Ecuador, comunícate con el ECU 911.
