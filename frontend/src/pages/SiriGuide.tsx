import { ArrowLeftIcon as ArrowLeft, ArrowSquareOutIcon as ExternalLink } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

export const SHORTCUT_NAME = 'Añadir a Compa Book'
// Atajo ya hecho, compartido por iCloud. Al instalarlo, iOS pide el token (pregunta de importación).
export const SHORTCUT_URL = 'https://www.icloud.com/shortcuts/7c4b8261912f4cafbb8138fab4f6567f'

// Guía para instalar el atajo de Siri ya hecho (contexto.md §5.4). La versión manual se quitó
// el 2026-12-05: con el enlace de iCloud basta.
export default function SiriGuide() {
  const { t } = useTranslation()

  return (
    <>
      <Link to="/ajustes" className="back-link">
        <ArrowLeft aria-hidden="true" />
        {t('nav.settings')}
      </Link>
      <h1>{t('siriGuide.title')}</h1>
      <p className="muted">{t('siriGuide.intro')}</p>

      <p className="alert alert-warning">{t('siriGuide.warning')}</p>

      <div className="card">
        <h2>{t('siriGuide.quickTitle')}</h2>
        <ol className="guide-steps">
          {(['token', 'add', 'paste'] as const).map((key) => (
            <li key={key} className="reading">
              {t(`siriGuide.quick.${key}`)}
            </li>
          ))}
        </ol>
        <a className="btn btn-primary" href={SHORTCUT_URL} target="_blank" rel="noopener noreferrer">
          {t('siriGuide.addShortcut')}
          <ExternalLink aria-hidden="true" />
          <span className="visually-hidden">{t('siriGuide.newTab')}</span>
        </a>
      </div>

      <div className="card">
        <h2>{t('siriGuide.useTitle')}</h2>
        <p className="reading">{t('siriGuide.use', { name: SHORTCUT_NAME })}</p>
      </div>

      <div className="card">
        <h2>{t('siriGuide.troubleTitle')}</h2>
        <ul className="guide-trouble">
          {(['notFound', 'token', 'limit'] as const).map((key) => (
            <li key={key} className="reading">
              {t(`siriGuide.trouble.${key}`, { name: SHORTCUT_NAME })}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
