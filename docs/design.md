# CompaBook: diseño visual

> Referencia visual de CompaBook. Se subordina a [`contexto.md`](contexto.md): si algo de aquí contradice una decisión del producto, manda el contexto.
> Dirección aprobada por Seven el 2026-12-05 sobre la propuesta interactiva de `propuestas/estilo` (fuera del repo): paleta **Brasa**, letra **Figtree**, logo de los dos compas, barra lateral, vidrio y brillos con medida, pantalla de carga y movimiento suave. Sustituye al estilo anterior basado en Morphic.

**Lectura de diseño:** app de estudio para gente que guarda y repasa conceptos, sobre todo desde el iPhone; sensación premium y cercana, como un cuaderno de un compa. Diales: ENERGÍA 2 / RITMO 2 / MOVIMIENTO 2.

---

## 1. Principios

1. **Leer es lo principal.** La ficha se lee en un par de minutos: texto de lectura cómodo, buen interlineado, contraste alto.
2. **Premium sin ruido.** Profundidad con un brillo de brasa y vidrio en sitios concretos; el resto, plano y limpio.
3. **Un acento con carácter.** El naranja llama es la acción principal, la selección y el subrayado. No decora.
4. **Movimiento con propósito.** Cada animación confirma algo (pulsar, abrir, cargar). Nada se mueve porque sí.
5. **Móvil primero y accesible.** WCAG AA, objetivos táctiles de 44 px, `prefers-reduced-motion` y `prefers-reduced-transparency`.

---

## 2. Identidad

- **Nombre:** CompaBook.
- **Logo** (`frontend/src/components/Logo.tsx`, `public/favicon.svg`): una **C abierta** en degradado `--ember` → `--accent` que abraza a **dos amigos en silueta**, uno con el brazo sobre el hombro del otro. Las siluetas usan el color del texto. Sin círculo ni caja alrededor.
- **Motivo propio: subrayado de marcador.** La palabra clave de un título lleva un subrayado grueso en `--mark` (como un rotulador sobre un cuaderno). Se usa en el título de la ficha y en el saludo del Inicio, no en todos los títulos.
- **Brillo de brasa:** un único brillo naranja difuminado, fijo abajo a la derecha (`body::before`). Da calor y profundidad detrás del vidrio. Nunca arriba a la izquierda ni más de uno.
- **Vidrio** (`--glass` + `backdrop-filter`): solo en la barra lateral, la caja de escribir del Inicio y la barra superior del celular. Con `prefers-reduced-transparency` pasa a fondo sólido.

---

## 3. Tema

- **Oscuro por defecto**, con tema claro según `prefers-color-scheme`.
- Se cambia en Ajustes (Sistema / Oscuro / Claro) y con el botón de tema de la barra lateral; se guarda en `localStorage` (`cb_theme`).
- Se aplica con `data-theme` en `<html>`. Un script en `index.html` lo aplica antes de pintar, para que la pantalla de carga no parpadee.
- `<meta name="theme-color">`: `#0b0b0c` / `#ffffff`.

---

## 4. Colores (paleta Brasa)

Valores en `frontend/src/index.css`. El naranja **lleva texto negro** (`--on-accent`): con blanco no llega a 4,5:1.

| Token | Oscuro | Claro | Uso |
|---|---|---|---|
| `--bg-canvas` | `#0b0b0c` | `#ffffff` | Fondo |
| `--bg-side` | `#121213` | `#f6f6f5` | Barra lateral (bajo el vidrio) |
| `--bg-card` | `#18181a` | `#f6f6f5` | Paneles, código |
| `--bg-raised` | `#222225` | `#ececea` | Campos, elemento activo, hover |
| `--text-strong` | `#f5f5f4` | `#0b0b0c` | Títulos y botones |
| `--text-reading` | `#d6d3d1` | `#292524` | Texto de lectura |
| `--text-muted` | `#a3a3a3` | `#57534e` | Secundario |
| `--accent` | `#fe5101` | `#fe5101` | Botón principal, selección |
| `--on-accent` | `#0b0b0c` | `#0b0b0c` | Texto sobre el naranja |
| `--ember` | `#ff8a3d` | `#ff8a3d` | Degradado del logo |
| `--accent-text` | `#ff7a3d` | `#c23d00` | Enlaces, iconos de sección, foco |
| `--mark` | naranja al 28 % | naranja al 22 % | Subrayado de marcador, selección de texto |
| `--glow` | naranja al 30 % | naranja al 16 % | Brillo de brasa |
| `--glass` | `#121213` al 62 % | blanco al 66 % | Vidrio |

Estados: éxito `#4ade80` / `#15803d`, error `#f2555a` / `#c62828`, aviso `#f5b544` / `#a15c00`, en proceso = `--accent-text`. Solo en indicadores y mensajes, nunca de fondo grande.

---

## 5. Tipografía

- **Figtree** (variable, autoalojada con `@fontsource-variable/figtree`) para todo: cercana, redonda sin ser infantil y muy legible en tamaños pequeños.
- Títulos en 700 con tracking `-0.025em`; texto de lectura en 400.
- **Monoespaciada** solo para código: `ui-monospace, "SF Mono", "JetBrains Mono", Consolas, monospace`.

### Escala

- Tamaños en `rem` para respetar el tamaño de letra del sistema.
- Máximo dos pesos por pantalla, además de los botones.

| Rol | Tamaño | Peso | Interlineado | Tracking | Token | Uso |
|---|---|---|---|---|---|---|
| caption | 12px | 400 | 1.4 | 0 | `--text-caption` | Fechas, canal del video, contadores |
| small | 14px | 400/500 | 1.45 | -0.01em | `--text-small` | Metadatos, ayudas, botones, pestañas |
| body | 16px | 400 | 1.6 | -0.011em | `--text-body` | **Texto de lectura de la ficha** y párrafos |
| body-lg | 18px | 500 | 1.45 | -0.015em | `--text-body-lg` | Campo para añadir un concepto, título de tarjeta |
| heading-sm | 20px | 600 | 1.35 | -0.02em | `--text-heading-sm` | Títulos de sección de la ficha («Qué es») |
| heading | 28px | 700 | 1.2 | -0.03em | `--text-heading` | Título de pantalla, título de la ficha |
| display | 36px (móvil) / 44px (≥ 768px) | 700 | 1.15 | -0.045em | `--text-display` | Solo en Bienvenida |
| code | 14px | 400 | 1.55 | 0 | `--text-code` | Bloque de código del ejemplo |

- El cuerpo siempre va alineado a la izquierda; solo se centran la Bienvenida y los estados vacíos.
- Ancho máximo de lectura de la ficha: **68ch**.

### Titular a dos tonos

El recurso de Morphic que se conserva: dos líneas del mismo tamaño, la primera en `--text-strong` y la segunda en `--text-muted`. Se usa **solo en la Bienvenida** y en los estados vacíos, no en cada pantalla.

- es: «Entiende cualquier concepto» / «en un par de minutos.»
- en: «Understand any concept» / «in a couple of minutes.»

---

## 6. Espaciado, formas y elevación

**Unidad base:** 4px.

| Token | Valor |
|---|---|
| `--space-1` | 4px |
| `--space-2` | 8px |
| `--space-3` | 12px |
| `--space-4` | 16px |
| `--space-5` | 20px |
| `--space-6` | 24px |
| `--space-8` | 32px |
| `--space-10` | 40px |
| `--space-12` | 48px |
| `--space-16` | 64px |

| Radio | Valor | Uso |
|---|---|---|
| `--radius-control` | 12px | Botones, campos, badges |
| `--radius-card` | 12px | Tarjetas del Cuaderno, tarjetas de video, bloque de código |
| `--radius-panel` | 16px | Ficha completa, panel de carga |
| `--radius-modal` | 24px | Modales y hojas inferiores |
| `--radius-full` | 999px | Píldoras de estado, chips de días |

- **Sin sombras** en tema oscuro; la elevación la dan las superficies.
- En tema claro, solo modales y menús llevan `--shadow-float: 0 8px 24px rgba(0, 0, 0, 0.12)`.
- Sin degradados.

---

## 7. Layout

- **Escritorio (≥ 1024px):** barra lateral fija a la izquierda (280 px, plegable a 72 px) y contenido centrado con ancho máximo de **720px** (la ficha, como mucho 68ch de texto).
- **Tablet y celular (< 1024px):** sin barra lateral fija; barra superior de vidrio con el botón para abrir el cuaderno (la barra lateral entra como hoja deslizante desde la izquierda, con fondo desenfocado detrás), el logo y «Nuevo concepto».
- Se respetan las zonas seguras del iPhone (`env(safe-area-inset-*)`).

---

## 8. Componentes

### Navegación: barra lateral (el índice del cuaderno)

- Arriba: logo + «CompaBook» y el botón de plegar.
- Botón principal **«Nuevo concepto»** (naranja) y el buscador del Cuaderno.
- Los conceptos agrupados por fecha («Hoy», «Esta semana», el mes), sin icono; el que se está generando lleva un punto naranja que late; el abierto, fondo `--bg-raised` y texto en negrita.
- Abajo: Ajustes, botón de tema (sol/luna, cambia entre oscuro y claro) y la cuenta.
- Fondo `--glass` con `backdrop-filter: blur(24px) saturate(1.6)`.

### Botones

| Tipo | Fondo | Texto | Uso |
|---|---|---|---|
| Principal | `--accent` | `#ffffff` | Una sola acción principal por pantalla: «Añadir», «Crear cuenta», «Reintentar» |
| Secundario | `--bg-raised` | `--text-strong` | «Reenviar código», «Cancelar» |
| Contorno | transparente, borde `--border-control` | `--text-strong` | Acciones terciarias |
| Peligro | transparente | `--status-error` | «Eliminar», «Eliminar cuenta» (siempre con confirmación) |

Todos: 16px de texto con peso 500, altura mínima de 44px, padding horizontal de 16px, `--radius-control`. Deshabilitado al 40% de opacidad. Mientras se envía, un *spinner* sustituye al texto y el ancho no cambia.

### Campos de texto

- Fondo `--bg-raised`, borde `--border-control`, `--radius-control`, altura de 48px y texto de 16px (con menos de 16px, Safari de iPhone hace zoom).
- Etiqueta encima (14px, `--text-muted`); error debajo (14px, `--status-error`) con icono.
- **Campo para añadir un concepto (Inicio):** 18px, botón principal «Añadir» pegado a la derecha y contador `0/200` que aparece al acercarse al límite.
- **Código de 6 dígitos:** seis casillas de 48 × 56 px, `inputmode="numeric"`, `autocomplete="one-time-code"` (iOS lo rellena desde el correo), y que permiten pegar el código entero.

### Tarjeta del Cuaderno

- `--bg-card`, `--radius-card`, borde `--border`, padding de 16px.
- Título del concepto (`body-lg`, `--text-strong`) y debajo la fecha (`caption`, `--text-muted`).
- A la derecha, la **píldora de estado** si no está completado: punto de color + texto («Generando…», «Error»), con fondo del color al 12%.
- Toda la tarjeta es pulsable. Eliminar va en un menú «⋯» o deslizando, siempre con confirmación.

### Ficha

- Contenedor `--bg-card`, `--radius-panel`, padding de 20px (móvil) o 32px (escritorio).
- Título (`heading`) con el `canonical_title` y debajo lo que escribió el usuario si es distinto (`small`, `--text-muted`).
- Tres secciones con título `heading-sm`: **Qué es**, **Para qué sirve**, **Ejemplo**. El texto va en `body` con `--text-reading`.
- `example_code`: bloque `--bg-canvas` (oscuro) o `--bg-raised` (claro), `--radius-card`, `code`, desplazamiento horizontal propio y botón «Copiar».
- Debajo, la sección **Videos**.

### Tarjetas de video

- Dos en fila en escritorio y apiladas en móvil, con 12px de separación.
- Miniatura 16:9 con `--radius-card` y `loading="lazy"`. Debajo, el título (`small`, peso 500, `--text-strong`, máximo 2 líneas) y el canal (`caption`, `--text-muted`).
- Al pasar el ratón la miniatura sube ligeramente de brillo; no hay sombra.
- Si no hay videos: texto `--text-muted` «No encontramos videos para este concepto».

### Panel de carga

- Ocupa el lugar de la ficha y tiene su misma forma: **skeleton** de un título y tres bloques de texto en `--bg-raised` con brillo animado.
- Encima, la **barra de etapas**: cuatro pasos, «En cola», «Escribiendo», «Buscando videos» y «¡Listo!». Si el trabajo vuelve a la cola tras un fallo pasajero, el texto del paso «En cola» pasa a «Reintentando…». Completado en `--status-success`, actual en `--status-progress` con pulso suave, pendiente en `--border-control`.
- Texto de la etapa actual (`body`, `--text-strong`) según la tabla de [`diseno-tecnico.md`](diseno-tecnico.md) §4.5, anunciado con `aria-live="polite"`.
- Con `prefers-reduced-motion`: sin brillo ni pulso, solo cambia el texto.
- **Error:** el panel cambia a icono + «No se pudo generar» en `--status-error` y el botón principal **Reintentar**.

### Mensajes

- **Aviso en línea:** fondo del color de estado al 12%, borde izquierdo de 3px en el color, texto `small` en `--text-strong`. Se usa para el límite diario, las notificaciones desactivadas o «revisa tu carpeta de spam».
- **Toast:** `--bg-floating`, `--radius-control`, encima de la barra inferior y 4 s de duración, para confirmaciones breves («Concepto eliminado»).

### Modal / hoja de confirmación

- En móvil es una hoja inferior y en escritorio un modal centrado de 400px. Fondo `--bg-floating`, `--radius-modal`, velo `rgba(0, 0, 0, 0.6)`.
- Para eliminar: título claro, una frase de consecuencia, botón **Peligro** y botón **Secundario** «Cancelar».

### Ajustes

- Lista de grupos en tarjetas `--bg-card`: Idioma, Tema, Recordatorios, Notificaciones, Atajo de Siri, Cuenta.
- **Días de la semana:** siete chips redondos (`--radius-full`, 40px) con la inicial. Activo: fondo `--accent` y texto blanco; inactivo: borde `--border-control`.
- **Hora:** `<input type="time">` nativo.
- **Token de Siri:** se muestra una sola vez en un bloque `code` con botón «Copiar» y el aviso de no compartir el atajo.

### Estados vacíos

- Cuaderno vacío: titular a dos tonos («Tu Cuaderno está vacío» / «Añade tu primer concepto.») y botón principal hacia Inicio.

---

## 9. Movimiento

Curvas: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` para entrar y responder; `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` para paneles que se deslizan. Nunca `ease-in`.

- **Pantalla de carga inicial** (`index.html`): el logo entra girando con un desenfoque que se aclara, el nombre se revela de izquierda a derecha y una línea naranja se llena; luego todo se funde con la app (mínimo ~1,3 s desde que abre). Con movimiento reducido, solo un instante.
- **Pulsar:** botones y elementos tocables bajan a `scale(0.97)` en 160 ms.
- **Hovers** (solo con ratón, `@media (hover: hover) and (pointer: fine)`): brillo que cruza «Nuevo concepto» y su + gira; la flecha de enviar sube 2 px; los iconos de la lista avanzan 2 px; las etiquetas de repaso se elevan 1 px con borde naranja; los videos se elevan y aparece un botón de reproducir en vidrio; el logo se inclina.
- **Cambio de pantalla:** entrada de 320 ms con opacidad, 6 px hacia arriba y un desenfoque de 3 px que se aclara.
- **Carga de una ficha:** barra de etapas y skeleton con brillo de 1,4 s.
- Interfaz: 150 a 300 ms. Solo `transform`, `opacity`, `filter` y colores.
- `prefers-reduced-motion: reduce`: sin desplazamientos; quedan fundidos cortos.

---

## 10. Iconos e imágenes

- **Phosphor** (`@phosphor-icons/react`), una sola familia, peso *regular*, 20 px, en `--icon`. Solo donde ayudan a orientarse (secciones de la ficha, acciones, barra lateral); los conceptos de la lista van sin icono.
- Las únicas imágenes son las miniaturas de YouTube. No hay ilustraciones ni fotos de stock.
- Iconos de la PWA: el logo sobre `#0b0b0c`, 192 px, 512 px y *maskable*.

---

## 11. Tokens CSS

La fuente de verdad son los tokens de `frontend/src/index.css` (primer bloque). Este documento solo describe sus papeles (§4).

