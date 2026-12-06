import { ArrowRightIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import AddConcept from '../components/AddConcept'
import ConceptRow from '../components/ConceptRow'
import { useRecentConcepts } from '../concepts/recentContext'
import { useUsage } from '../concepts/useUsage'

const RECENT = 5

export default function Home() {
  const { t } = useTranslation()
  const { usage, refresh } = useUsage()
  const recent = useRecentConcepts()
  const items = recent.items.slice(0, RECENT)

  return (
    <>
      <div className="home-hero">
        <h1 className="home-title">
          {t('home.hello.before')}
          <span className="marker">{t('home.hello.mark')}</span>
          {t('home.hello.after')}
        </h1>
        <p className="home-sub">{t('home.subtitle')}</p>
        <AddConcept usage={usage} onLimitReached={() => void refresh()} />
      </div>

      {/* En escritorio la barra lateral ya enseña los conceptos: aquí solo en tablet y celular. */}
      <section className="stack home-recent" aria-labelledby="recent-title">
        <h2 id="recent-title">{t('home.recent')}</h2>
        {recent.status === 'error' ? (
          <p className="alert alert-error" role="alert">
            {t('notebook.loadError')}{' '}
            <button type="button" className="link-button" onClick={() => void recent.reload()}>
              {t('notebook.retry')}
            </button>
          </p>
        ) : items.length > 0 ? (
          <>
            <ul className="concept-list">
              {items.map((concept) => (
                <ConceptRow key={concept.id} concept={concept} />
              ))}
            </ul>
            <Link to="/cuaderno" className="btn btn-glass btn-chip">
              {t('home.seeAll')}
              <ArrowRightIcon aria-hidden="true" />
            </Link>
          </>
        ) : recent.status === 'ready' ? (
          <p className="muted">{t('home.emptyRecent')}</p>
        ) : null}
      </section>
    </>
  )
}
