# Cierre de la Fase 4: fundamentos y prueba de riesgos

Cerrada el 2026-12-05. Las pruebas de concepto se hicieron entre el 2026-10-22 y el 2026-10-23; sus procedimientos y resultados están en [`pruebas-riesgo.md`](pruebas-riesgo.md).

## Qué se comprobó

| Riesgo | Resultado |
|---|---|
| FastAPI bajo `/api` en Vercel, mismo dominio que la web | ✅ Es la arquitectura en producción desde la Fase 5 |
| Cookie de sesión en Safari y en la PWA instalada (iPhone) | ✅ A a G. Safari y la app instalada **no comparten cookies** (C2): hay que iniciar sesión dentro de la app. H (8 días sin abrir) se sustituye por la sesión real; I no aplica |
| Push al iPhone y a Android | ✅ P1 a P7; confirmado de nuevo con los recordatorios reales en la Fase 7 |
| `pg_cron` → `pg_net` → Vercel | ✅ C1 a C6. El plan gratuito de Supabase **no pausó** el proyecto en 41 días con las tareas corriendo cada minuto |

## Qué se retiró

- **Backend:** `app/poc.py` (`/poc/cookie`), `app/poc_push.py` (`/poc/push/*`), `app/poc_cron.py` (`/internal/ping`), su registro en `app/main.py` y sus pruebas (`test_poc_cookie.py`, `test_poc_push.py`, `test_poc_cron.py`).
- **Frontend:** `PruebaCookie.tsx`, `PruebaPush.tsx`, las rutas `/prueba-cookie` y `/prueba-push`, los enlaces de Inicio y Bienvenida (y sus pruebas) y los estilos `.poc` y `.poc-link`.
- **Supabase:** la tarea `compabook-ping` (`select cron.unschedule('compabook-ping');`). Quedan `compabook-cleanup`, `compabook-jobs` y `compabook-reminders`.

`frontend/public/sw.js` **no** se retira: en la Fase 7 pasó a ser el service worker definitivo.

## Pendientes

- Comprobar con la sesión real que la app instalada sigue con la sesión abierta tras 8 días o más sin abrirla (`contexto.md` §12).
- Las variables VAPID e `INTERNAL_SECRET` siguen en Vercel: las usan los recordatorios y el reloj.
