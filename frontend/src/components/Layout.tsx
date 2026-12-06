import { PlusIcon } from '@phosphor-icons/react'
import { Suspense, useEffect, useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet, useLocation } from 'react-router-dom'

import { RecentConceptsProvider } from '../concepts/recent'
import Logo from './Logo'
import Sidebar from './Sidebar'

const COLLAPSED_KEY = 'cb_side_collapsed'

// Estructura con sesión (design.md §7): barra lateral fija en escritorio; en tablet y celular,
// barra superior de vidrio y la lateral como hoja deslizante.
export default function Layout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === '1')

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  function toggleCollapsed() {
    setCollapsed((value) => {
      localStorage.setItem(COLLAPSED_KEY, value ? '0' : '1')
      return !value
    })
  }

  // Al elegir un enlace de la hoja, se cierra.
  function closeOnLink(event: MouseEvent) {
    if ((event.target as HTMLElement).closest('a')) setOpen(false)
  }

  return (
    <RecentConceptsProvider>
    <div className={`shell${collapsed ? ' is-collapsed' : ''}${open ? ' is-open' : ''}`}>
      <aside id="sidebar" className="side" aria-label={t('nav.label')} onClick={closeOnLink}>
        <Sidebar collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
      </aside>
      <div className="scrim" aria-hidden="true" onClick={() => setOpen(false)} />

      <div className="main-col">
        <header className="topbar">
          <button
            type="button"
            className="icon-button"
            aria-label={t('side.open')}
            aria-controls="sidebar"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            {/* Menú propio: dos rayas, la de abajo más corta. */}
            <svg className="menu-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9h16M4 15h10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <Link to="/" className="side-logo">
            <Logo size={28} className="logo" />
            <span className="wordmark">CompaBook</span>
          </Link>
          {/* En Inicio ya está la caja para escribir: el «+» solo aparece en las demás pantallas. */}
          <Link
            to="/"
            className={`icon-button topbar-new${onHome ? ' is-hidden' : ''}`}
            aria-label={t('side.new')}
            aria-hidden={onHome || undefined}
            tabIndex={onHome ? -1 : undefined}
          >
            <PlusIcon aria-hidden="true" />
          </Link>
        </header>
        <main className="content">
          {/* Mientras llega el código de la pantalla, la barra lateral sigue en su sitio. */}
          <Suspense fallback={<div className="page-loading" role="status" aria-busy="true" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
    </RecentConceptsProvider>
  )
}
