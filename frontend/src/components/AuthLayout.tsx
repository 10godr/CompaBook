import { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet } from 'react-router-dom'

import { type Language, setLanguage } from '../i18n'
import { LEGAL_KEYS } from '../legal/content'
import Logo from './Logo'
import Segmented from './Segmented'

const LANGUAGES: Language[] = ['es', 'en']

// Marco de las pantallas sin sesión (y de los textos legales): marca, idioma y contenido centrado.
export default function AuthLayout({ wide = false }: { wide?: boolean }) {
  const { t, i18n } = useTranslation()

  return (
    <div className="auth-page">
      <header className="auth-header">
        <Link to="/bienvenida" className="side-logo">
          <Logo size={30} className="logo" />
          <span className="wordmark">CompaBook</span>
        </Link>
        <Segmented
          small
          label={t('auth.interfaceLanguage')}
          value={i18n.language as Language}
          options={LANGUAGES.map((language) => ({ value: language, label: language.toUpperCase() }))}
          onChange={setLanguage}
        />
      </header>
      <main className={wide ? 'auth-main auth-main-wide' : 'auth-main'}>
        <Suspense fallback={<div className="page-loading" role="status" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      {/* En las páginas legales ya están sus pestañas: el pie sobra. */}
      {wide ? null : (
        <footer className="legal-footer">
          <nav aria-label={t('legal.label')}>
            {LEGAL_KEYS.map((key) => (
              <Link key={key} to={`/legal/${key}`}>
                {t(`legal.${key}`)}
              </Link>
            ))}
          </nav>
        </footer>
      )}
    </div>
  )
}
