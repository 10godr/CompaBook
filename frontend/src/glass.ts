// Brillo del vidrio líquido (design.md §8): el reflejo de los botones de vidrio sigue al puntero
// y, en el iPhone, aparece donde se toca. Un solo oyente para toda la app.
const SELECTOR = '.btn-secondary, .btn-outline, .btn-glass'

function place(event: PointerEvent) {
  const target = (event.target as Element | null)?.closest<HTMLElement>(SELECTOR)
  if (!target) return
  const box = target.getBoundingClientRect()
  target.style.setProperty('--gx', `${event.clientX - box.left}px`)
  target.style.setProperty('--gy', `${event.clientY - box.top}px`)
}

function reset(event: PointerEvent) {
  const target = (event.target as Element | null)?.closest<HTMLElement>(SELECTOR)
  if (!target || target.contains(event.relatedTarget as Node | null)) return
  target.style.removeProperty('--gx')
  target.style.removeProperty('--gy')
}

export function startGlass() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  document.addEventListener('pointermove', place, { passive: true })
  document.addEventListener('pointerdown', place, { passive: true })
  document.addEventListener('pointerout', reset, { passive: true })
}
