import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, NavLink, useParams } from 'react-router-dom'

import { LEGAL_EMAIL, LEGAL_KEYS, LEGAL_UPDATED, legalDoc, type Block, type LegalKey } from '../legal/content'

// El correo de contacto se convierte en enlace dentro de cualquier párrafo.
function withEmail(text: string) {
  const parts = text.split(LEGAL_EMAIL)
  return parts.map((part, index) => (
    <Fragment key={index}>
      {part}
      {index < parts.length - 1 ? <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a> : null}
    </Fragment>
  ))
}

function renderBlock(block: Block, index: number) {
  if (typeof block === 'string') return <p key={index}>{withEmail(block)}</p>
  return (
    <ul key={index}>
      {block.list.map((item) => (
        <li key={item}>{withEmail(item)}</li>
      ))}
    </ul>
  )
}

// Privacidad, cookies y términos (diseño técnico §10). Se ven con y sin sesión.
export default function Legal() {
  const { t, i18n } = useTranslation()
  const { doc } = useParams()
  if (!LEGAL_KEYS.includes(doc as LegalKey)) return <Navigate to="/legal/privacidad" replace />
  const content = legalDoc(i18n.language, doc as LegalKey)
  const updated = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(LEGAL_UPDATED))

  return (
    <div className="legal">
      <nav className="legal-tabs" aria-label={t('legal.label')}>
        {LEGAL_KEYS.map((key) => (
          <NavLink key={key} to={`/legal/${key}`}>
            {t(`legal.${key}`)}
          </NavLink>
        ))}
      </nav>

      <header className="legal-header">
        <h1>
          <span className="marker">{content.title}</span>
        </h1>
        <p className="legal-updated">{t('legal.updated', { date: updated })}</p>
        <p className="legal-intro">{content.intro}</p>
      </header>

      <div className="legal-body">
        <nav className="legal-index" aria-label={t('legal.index')}>
          <ol>
            {content.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.heading}</a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="legal-text">
          {content.sections.map((section) => (
            <section key={section.id} id={section.id} className="legal-section" aria-labelledby={`${section.id}-h`}>
              <h2 id={`${section.id}-h`}>{section.heading}</h2>
              {section.blocks.map(renderBlock)}
            </section>
          ))}
        </article>
      </div>
    </div>
  )
}
