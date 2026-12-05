# Cierre de la Fase 7: recordatorios

Cerrada el 2026-12-05. Entregada en los PR #37 a #40. Probada en producción por Seven el 2026-12-05 («funcionan los reminders»; sin detalle por paso ni por dispositivo).

## Qué entrega

- **Ajustes → Recordatorios** (de la cuenta): activar, hora (`<input type="time">`) y días de la semana con chips. Se guarda con `PUT /reminders` junto con la zona horaria del dispositivo. Si están activados y ningún dispositivo puede recibirlos, un aviso lo dice.
- **Ajustes → Notificaciones** (de este dispositivo): activar (permiso pedido dentro del toque, clave VAPID, suscripción y `POST /push/subscriptions`), enviar un aviso de prueba y desactivar. Mensajes claros para un navegador sin soporte, un iPhone sin la app instalada y un permiso bloqueado.
- **Reloj** `POST /internal/reminders` cada minuto (`compabook-reminders` en `pg_cron`): envía en la hora local del usuario, con ventana de 2 h, sin duplicados y sin enviar con el Cuaderno vacío (`diseno-tecnico.md` §4.6).
- **Service worker** (`frontend/public/sw.js`): muestra el aviso con su `tag`, abre `/cuaderno/:id` al tocarlo (solo rutas de la propia web) y se activa sin esperar a cerrar pestañas.

### Decisiones

1. Chips de días de hasta 44 px (`--touch-min`) en lugar de los 40 px de `design.md`: es el mínimo táctil de la app. En pantallas estrechas se encogen para caber en una fila.
2. Al abrir Ajustes, si el dispositivo ya está suscrito, se vuelve a registrar en la cuenta: si otra cuenta lo usó antes, los avisos pasan a la actual (la API ya lo contemplaba).
3. Las variables VAPID están solo en *Production*: en las previews el botón de activar dice que las notificaciones no están disponibles. Los recordatorios se prueban en producción.

## Pruebas

- **Backend:** las del reloj y la API (PR #37 a #39): 729 en total al cerrar el PR #39.
- **Frontend:** 13 nuevas en `Reminders.test.tsx` (cargar, guardar con días ordenados y zona horaria, sin días, aviso sin dispositivos, error al cargar, sin soporte, iPhone sin instalar, activar, permiso denegado, sin claves VAPID, dispositivo ya suscrito y aviso de prueba, desactivar).
- **Producción:** `compabook-reminders` (jobid 4) responde 200 con sus contadores desde el 2026-12-05.

## Configuración necesaria

- Vercel (*Production*): `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` e `INTERNAL_SECRET`. `VAPID_SUBJECT` es opcional.
- Supabase: tarea `compabook-reminders` cada minuto, con el SQL de `diseno-tecnico.md` §4.2. Para pararla: `select cron.unschedule('compabook-reminders');`.

## Criterios de aceptación (`diseno-tecnico.md` §11)

| Criterio | Estado |
|---|---|
| Elegir hora y días; la notificación llega en el iPhone con un margen de ±2 minutos | ✅ Reportado por Seven («funcionan»); falta anotar el modelo y la versión de iOS |
| No llega en días no elegidos, ni dos veces el mismo día, ni con el Cuaderno vacío, ni fuera de la ventana | ✅ Con pruebas automáticas del reloj (PR #39); no se forzó en producción |
| Tocarla abre el concepto sugerido | Sin anotar por separado: comprobarlo al probar Android |
| Lo mismo en Android (Chrome, instalada y sin instalar) | Pendiente de anotar |

## Pendientes

- Anotar en qué dispositivos se probó (iPhone y Android) y marcar los criterios en `diseno-tecnico.md`.
- **Siguiente:** Fase 8 (Siri: tokens personales, endpoint y guía del atajo). Los tokens sirven también para el MCP de CompaBook.
