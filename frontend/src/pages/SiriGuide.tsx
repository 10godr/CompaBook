import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import CodeBlock from '../components/CodeBlock'

const STEPS = ['open', 'dictate', 'request', 'headers', 'body', 'value', 'show', 'name'] as const

// Guía paso a paso para crear el atajo de Siri (contexto.md §5.4). La URL sale del propio
// dominio, así sirve igual en producción que en una preview.
export default function SiriGuide() {
  const { t } = useTranslation()
  const url = `${window.location.origin}/api/v1/siri/concepts`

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
        <h2>{t('siriGuide.urlTitle')}</h2>
        <CodeBlock code={url} language="URL" />
      </div>

      <ol className="guide-steps">
        {STEPS.map((step) => (
          <li key={step} className="reading">
            {t(`siriGuide.steps.${step}`)}
          </li>
        ))}
      </ol>

      <div className="card">
        <h2>{t('siriGuide.useTitle')}</h2>
        <p className="reading">{t('siriGuide.use')}</p>
      </div>

      <div className="card">
        <h2>{t('siriGuide.troubleTitle')}</h2>
        <p className="reading">{t('siriGuide.trouble')}</p>
      </div>
    </>
  )
}
