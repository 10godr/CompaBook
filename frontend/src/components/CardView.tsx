import { useTranslation } from 'react-i18next'

import type { ConceptDetail } from '../concepts/types'
import CodeBlock from './CodeBlock'
import VideoCards from './VideoCards'

// La ficha terminada. Todo lo que escribió la IA se pinta como texto, nunca como HTML
// (diseno-tecnico.md §5.3); los saltos de línea se respetan con CSS.
export default function CardView({ concept }: { concept: ConceptDetail }) {
  const { t } = useTranslation()
  const card = concept.card
  if (!card) return null
  const typedDiffers = concept.title.trim().toLowerCase() !== card.canonical_title.trim().toLowerCase()

  return (
    <article className="ficha">
      <header className="ficha-header">
        <h1>{card.canonical_title}</h1>
        {typedDiffers ? <p className="muted">{t('concept.youWrote', { title: concept.title })}</p> : null}
      </header>
      <section className="ficha-section">
        <h2>{t('concept.sections.what_is')}</h2>
        <p className="reading">{card.what_is}</p>
      </section>
      <section className="ficha-section">
        <h2>{t('concept.sections.what_for')}</h2>
        <p className="reading">{card.what_for}</p>
      </section>
      <section className="ficha-section">
        <h2>{t('concept.sections.example')}</h2>
        <p className="reading">{card.example}</p>
        {card.example_code ? <CodeBlock code={card.example_code} language={card.example_code_language} /> : null}
      </section>
      <VideoCards videos={concept.videos} />
    </article>
  )
}
