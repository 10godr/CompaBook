import { ArrowLeftIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { useAuth } from '../auth/context'
import Logo from '../components/Logo'

// Página 404: una dirección que no existe. Se ve con y sin sesión.
export default function NotFound() {
  const { t } = useTranslation()
  const { status } = useAuth()

  return (
    <div className="not-found">
      <div className="not-found-code" aria-hidden="true">
        <span>4</span>
        <Logo size={88} className="logo not-found-logo" />
        <span>4</span>
      </div>
      <h1 className="display">
        {t('notFound.titleBefore')}
        <span className="marker">{t('notFound.titleMark')}</span>
        {t('notFound.titleAfter')}
      </h1>
      <p className="not-found-text">{t('notFound.text')}</p>
      <Link to="/" className="btn btn-primary not-found-action">
        <ArrowLeftIcon aria-hidden="true" weight="bold" />
        {status === 'authenticated' ? t('notFound.home') : t('notFound.welcome')}
      </Link>
    </div>
  )
}
