import { CheckIcon as Check, CopyIcon as Copy } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

// Código con botón «Copiar»: el ejemplo de una ficha o un token recién creado.
export default function CodeBlock({ code, language }: { code: string; language: string | null }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
    } catch {
      // Sin permiso del navegador no hay nada que hacer: el código sigue a la vista para copiarlo.
    }
  }

  return (
    <div className="code-block">
      <div className="code-head">
        <span className="code-language">{language}</span>
        <button type="button" className="code-copy" onClick={() => void copy()}>
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? t('concept.copied') : t('concept.copy')}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  )
}
