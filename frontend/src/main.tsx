import '@fontsource-variable/figtree'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './i18n'
import './index.css'
import App from './App.tsx'
import { startGlass } from './glass'
import { initTheme } from './theme'

initTheme()

startGlass()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// La pantalla de carga se queda lo justo para verse completa y luego se funde con la app.
const splash = document.getElementById('splash')
if (splash) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const wait = Math.max(0, (reduced ? 150 : 1300) - performance.now())
  setTimeout(() => {
    splash.classList.add('done')
    setTimeout(() => splash.remove(), 600)
  }, wait)
}
