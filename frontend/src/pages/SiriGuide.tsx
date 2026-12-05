import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import CodeBlock from '../components/CodeBlock'

export const SHORTCUT_NAME = 'Añadir a Compa Book'

// Cada paso con lo que hay que copiar tal cual. El nombre del atajo va con «Compa Book»
// separado porque así lo transcribe Siri; junto no lo encuentra (probado en iPhone, 12/2026).
function steps(url: string): { key: string; copy?: { label: string; value: string }[] }[] {
  return [
    { key: 'token' },
    { key: 'dictate' },
    { key: 'request', copy: [{ label: 'URL', value: url }] },
    { key: 'headers', copy: [{ label: 'Clave / Key', value: 'Authorization' }] },
    { key: 'body', copy: [{ label: 'Clave / Key', value: 'text' }] },
    { key: 'value', copy: [{ label: 'Clave / Key', value: 'message' }] },
    { key: 'show' },
    { key: 'name', copy: [{ label: 'Nombre / Name', value: SHORTCUT_NAME }] },
  ]
}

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

      <ol className="guide-steps">
        {steps(url).map((step) => (
          <li key={step.key} className="guide-step">
            <p className="reading">{t(`siriGuide.steps.${step.key}`)}</p>
            {step.copy?.map((field) => (
              <CodeBlock key={field.value} code={field.value} language={field.label} />
            ))}
          </li>
        ))}
      </ol>

      <div className="card">
        <h2>{t('siriGuide.useTitle')}</h2>
        <p className="reading">{t('siriGuide.use', { name: SHORTCUT_NAME })}</p>
      </div>

      <div className="card">
        <h2>{t('siriGuide.troubleTitle')}</h2>
        <ul className="guide-trouble">
          {(['notFound', 'literal', 'token', 'limit'] as const).map((key) => (
            <li key={key} className="reading">
              {t(`siriGuide.trouble.${key}`, { name: SHORTCUT_NAME })}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
