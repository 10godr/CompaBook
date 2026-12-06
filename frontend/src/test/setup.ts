import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

import { setLanguage } from '../i18n'

// Con toda la suite en paralelo algunas pantallas tardan más de 1 s en aparecer en jsdom:
// 3 s evitan fallos intermitentes sin esconder errores reales.
configure({ asyncUtilTimeout: 3000 })

beforeEach(() => {
  localStorage.clear()
  setLanguage('es')
  // jsdom no trae matchMedia, que usan el tema y las páginas de prueba.
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})
