# Cierre de la Fase 8: atajo de Siri

Cerrada el 2026-12-05. Entregada en los PR #43 (backend), #44 (Ajustes y guía) y #45 (guía revisada tras la prueba). Probada en producción por Seven el 2026-12-05 en su iPhone: «Oye Siri, Añadir a Compa Book», dicta el concepto, Siri confirma y la ficha aparece en el Cuaderno.

## Qué entrega

- **Tokens personales** (`api_tokens`, migración 0006, RLS sin políticas): solo se guarda el hash. Se crean, listan y revocan en **Ajustes → Atajo de Siri**. El valor se muestra una vez, ya como `Bearer cb_…`, que es lo que se pega en la cabecera del atajo.
- **`POST /api/v1/siri/concepts`** con `Authorization: Bearer`: guarda el concepto (`source = siri`) en cola y responde siempre `{ message }` para que Siri lo lea, también en los errores.
- **Atajo ya hecho** (PR #46): enlace de iCloud con pregunta de importación; al instalarlo, iOS pide el token. La guía empieza por «Instalarlo en 3 pasos» con el botón «Añadir atajo». La pregunta se borraba sola al crearla; se arregló reiniciando el iPhone. El primer enlace llevaba dos cabeceras vacías y iOS cortaba la conexión («The network connection was lost»); se volvió a compartir sin ellas (PR #47).
- **Guía** en `/ajustes/siri` (es/en), plegada como «Crearlo a mano»: 8 pasos, cada valor con su botón Copiar (URL, `Authorization`, `text`, `message` y el nombre del atajo), cómo usarlo y qué hacer si falla.

### Decisiones

1. Máximo 5 tokens vigentes por cuenta; prefijo `cb_` para reconocerlos.
2. Restablecer la contraseña por correo revoca todos los tokens; cambiarla desde Ajustes no.
3. Cuenta suspendida o sin verificar: sus tokens dejan de valer al instante (se mira en cada petición).
4. 30 conceptos por hora y token, además del límite diario.
5. Un token no válido responde en los dos idiomas, porque no se sabe de quién es.
6. El nombre del atajo es **«Añadir a Compa Book»**, separado: Siri transcribe «CompaBook» como «Compa Book» y con el nombre junto no encuentra el atajo.

## Lo aprendido en la prueba real (reflejado en la guía)

- La acción «Dictar texto» viene en inglés: hay que cambiar el idioma o entiende mal los conceptos.
- Al pegar la URL se puede colar la variable «Texto dictado» delante (`unsupported URL`).
- Si el valor de `text` se escribe a mano, se guarda literalmente «Texto dictado»: tiene que ser la variable (burbuja azul).
- Con el botón lateral no hay que decir «Oye Siri»: se toma como parte de la orden.
- El nombre de la marca junto no lo reconoce Siri (ver decisión 6).

## Pruebas

- **Backend:** 36 nuevas en `tests/test_tokens.py` (esquema y RLS, crear/listar/revocar, aislamiento, límites, idiomas, 401, suspendida, restablecer contraseña, registros sin el token).
- **Frontend:** 9 en `SiriTokens.test.tsx` (tarjeta de Ajustes y guía).
- **Producción:** token falso → 401 con el mensaje para Siri; atajo real en iPhone ✅.

## Criterios de aceptación (`diseno-tecnico.md` §11)

| Criterio | Estado |
|---|---|
| Dictar un concepto lo crea y Siri confirma en el idioma del usuario | ✅ iPhone de Seven, en español |
| Un token revocado devuelve 401 | ✅ Con pruebas automáticas; en producción se probó con un token inventado |

## Pendientes

- Probar el mismo endpoint desde una app de atajos de Android (`diseno-tecnico.md` §11).
- **Siguiente:** Fase 9 (textos legales es/en y publicación). Después, el MCP de CompaBook reutilizando los tokens.
