import { GearSixIcon, MagnifyingGlassIcon, MoonIcon, PlusIcon, SidebarSimpleIcon, SunIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation } from 'react-router-dom'

import { useAuth } from '../auth/context'
import { isActive, type ConceptSummary } from '../concepts/types'
import { useRecentConcepts } from '../concepts/recentContext'
import { getThemePreference, setThemePreference } from '../theme'
import Logo from './Logo'

const DAY = 24 * 60 * 60 * 1000

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

// Agrupa por «Hoy», «Esta semana» y después por mes, como las páginas de un cuaderno.
function groupByDate(items: ConceptSummary[], language: string, labels: { today: string; week: string }) {
  const today = startOfDay(new Date())
  const groups: { label: string; items: ConceptSummary[] }[] = []
  for (const item of items) {
    const created = new Date(item.created_at)
    const day = startOfDay(created)
    let label: string
    if (day >= today) label = labels.today
    else if (day > today - 7 * DAY) label = labels.week
    else {
      const sameYear = created.getFullYear() === new Date().getFullYear()
      label = new Intl.DateTimeFormat(language, { month: 'long', year: sameYear ? undefined : 'numeric' }).format(created)
      label = label.charAt(0).toUpperCase() + label.slice(1)
    }
    // Un grupo por etiqueta aunque la lista llegue desordenada.
    const group = groups.find((existing) => existing.label === label)
    if (group) group.items.push(item)
    else groups.push({ label, items: [item] })
  }
  return groups
}

function currentTheme(): 'dark' | 'light' {
  const preference = getThemePreference()
  if (preference !== 'system') return preference
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

interface Props {
  collapsed: boolean
  onToggleCollapsed: () => void
}

// La barra lateral (design.md §8): el índice del cuaderno.
export default function Sidebar({ collapsed, onToggleCollapsed }: Props) {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const { pathname } = useLocation()
  const list = useRecentConcepts()
  const [theme, setTheme] = useState(currentTheme)
  const reload = list.reload

  // Al cambiar de pantalla (p. ej. tras añadir o borrar un concepto) la lista se pone al día.
  // La primera carga ya la hace useConceptList.
  const lastPath = useRef(pathname)
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    void reload()
  }, [pathname, reload])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setThemePreference(next)
    setTheme(next)
  }

  const groups = groupByDate(list.items, i18n.language, { today: t('side.today'), week: t('side.week') })
  const ThemeIcon = theme === 'dark' ? SunIcon : MoonIcon

  return (
    <>
      <div className="side-brand">
        <Link to="/" className="side-logo" aria-label="CompaBook">
          <Logo size={32} className="logo" />
          <span className="wordmark">CompaBook</span>
        </Link>
        <button
          type="button"
          className="icon-button side-collapse"
          aria-label={collapsed ? t('side.expand') : t('side.collapse')}
          aria-expanded={!collapsed}
          onClick={onToggleCollapsed}
        >
          <SidebarSimpleIcon aria-hidden="true" />
        </button>
      </div>

      <Link to="/" className="side-new" aria-label={collapsed ? t('side.new') : undefined}>
        <PlusIcon aria-hidden="true" weight="bold" />
        <span className="side-text">{t('side.new')}</span>
      </Link>
      <NavLink to="/cuaderno" end className="side-item side-search" aria-label={collapsed ? t('side.search') : undefined}>
        <MagnifyingGlassIcon aria-hidden="true" />
        <span className="side-text">{t('side.search')}</span>
      </NavLink>

      <nav className="side-list" aria-label={t('side.concepts')}>
        {list.status === 'error' ? (
          <p className="side-note">
            {t('side.loadError')}{' '}
            <button type="button" className="link-button" aria-label={t('side.retry')} onClick={() => void reload()}>
              {t('notebook.retry')}
            </button>
          </p>
        ) : list.status === 'loading' && list.items.length === 0 ? (
          <div className="side-skeleton" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        ) : list.items.length === 0 ? (
          <p className="side-note">{t('side.empty')}</p>
        ) : (
          groups.map((group) => (
            <div key={group.label} className="side-group">
              <p className="side-group-label">{group.label}</p>
              <ul>
                {group.items.map((concept) => (
                  <li key={concept.id}>
                    <NavLink to={`/cuaderno/${concept.id}`} className="side-item">
                      {isActive(concept.status) ? (
                        <span className="side-dot" role="img" aria-label={t(`status.${concept.status}`)} />
                      ) : null}
                      <span className="side-text">{concept.card_title ?? concept.title}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </nav>

      <div className="side-foot">
        <NavLink to="/ajustes" className="side-item" aria-label={collapsed ? t('nav.settings') : undefined}>
          <GearSixIcon aria-hidden="true" />
          <span className="side-text">{t('nav.settings')}</span>
        </NavLink>
        <button type="button" className="side-item" onClick={toggleTheme} aria-label={collapsed ? t(theme === 'dark' ? 'side.toLight' : 'side.toDark') : undefined}>
          <ThemeIcon aria-hidden="true" />
          <span className="side-text">{t(theme === 'dark' ? 'side.toLight' : 'side.toDark')}</span>
        </button>
        {user ? (
          <div className="side-account">
            <span className="side-avatar" aria-hidden="true">
              {user.email.charAt(0).toUpperCase()}
            </span>
            <span className="side-text">{user.email}</span>
          </div>
        ) : null}
      </div>
    </>
  )
}
