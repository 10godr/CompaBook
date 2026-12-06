import { ArrowRightIcon } from '@phosphor-icons/react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { api } from '../api'
import { useAuth } from '../auth/context'
import { formatDate } from '../concepts/format'
import { errorMessage } from '../errors'
import CodeBlock from './CodeBlock'
import ConfirmDialog from './ConfirmDialog'
import Toast from './Toast'

interface ApiToken {
  id: string
  name: string
  created_at: string
  last_used_at: string | null
}

const NAME_MAX = 60

// Ajustes → «Atajo de Siri» (design.md §7): crear un token, verlo una sola vez y revocarlo.
export default function SiriTokens() {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const [tokens, setTokens] = useState<ApiToken[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [name, setName] = useState('iPhone')
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  // El valor solo existe en la respuesta de crear: al cerrar este bloque ya no se puede ver.
  const [created, setCreated] = useState<string | null>(null)
  const [revoking, setRevoking] = useState<ApiToken | null>(null)
  const [revokeError, setRevokeError] = useState('')
  const [toast, setToast] = useState('')
  const closeToast = useCallback(() => setToast(''), [])
  const closeRevoke = useCallback(() => {
    setRevoking(null)
    setRevokeError('')
  }, [])

  const load = useCallback(async () => {
    setLoadError(false)
    try {
      setTokens((await api<{ items: ApiToken[] }>('/tokens')).items)
    } catch {
      setLoadError(true)
    }
  }, [])

  // Primera carga; `load` queda para reintentar y para refrescar tras crear o revocar.
  useEffect(() => {
    let active = true
    api<{ items: ApiToken[] }>('/tokens')
      .then((data) => active && setTokens(data.items))
      .catch(() => active && setLoadError(true))
    return () => {
      active = false
    }
  }, [])

  const date = (iso: string) => formatDate(iso, i18n.language, user?.timezone)

  async function create(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setFormError(t('settings.siri.nameRequired'))
    setFormError('')
    setBusy(true)
    try {
      const data = await api<ApiToken & { token: string }>('/tokens', { method: 'POST', body: { name: trimmed } })
      setCreated(data.token)
      await load()
    } catch (failure) {
      setFormError(errorMessage(t, failure))
    } finally {
      setBusy(false)
    }
  }

  async function confirmRevoke() {
    if (!revoking) return
    setBusy(true)
    try {
      await api(`/tokens/${revoking.id}`, { method: 'DELETE' })
      closeRevoke()
      setToast(t('settings.siri.revoked'))
      await load()
    } catch (failure) {
      setRevokeError(errorMessage(t, failure))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card">
      <h2>{t('settings.siri.title')}</h2>
      <p className="muted">{t('settings.siri.description')}</p>
      <Link to="/ajustes/siri" className="btn btn-glass btn-chip">
        {t('settings.siri.guideLink')}
        <ArrowRightIcon aria-hidden="true" />
      </Link>

      {created ? (
        <div className="stack">
          <p className="alert alert-warning">{t('settings.siri.createdWarning')}</p>
          <CodeBlock code={`Bearer ${created}`} language="Authorization" />
          <button type="button" className="btn btn-secondary" onClick={() => setCreated(null)}>
            {t('settings.siri.done')}
          </button>
        </div>
      ) : (
        <form className="stack" onSubmit={create} noValidate>
          <div className="field">
            <label className="field-label" htmlFor="token-name">
              {t('settings.siri.name')}
            </label>
            <input
              id="token-name"
              className="input"
              value={name}
              maxLength={NAME_MAX}
              aria-invalid={formError ? true : undefined}
              aria-describedby="token-name-hint"
              onChange={(event) => setName(event.target.value)}
            />
            <p id="token-name-hint" className="hint">
              {t('settings.siri.nameHint')}
            </p>
          </div>
          {formError ? (
            <p className="alert alert-error" role="alert">
              {formError}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {t('settings.siri.create')}
          </button>
        </form>
      )}

      {loadError ? (
        <>
          <p className="alert alert-error" role="alert">
            {t('settings.siri.loadError')}
          </p>
          <button type="button" className="btn btn-outline" onClick={() => void load()}>
            {t('notebook.retry')}
          </button>
        </>
      ) : tokens === null ? (
        <p className="muted">{t('common.loading')}</p>
      ) : tokens.length === 0 ? (
        <p className="muted">{t('settings.siri.none')}</p>
      ) : (
        <ul className="token-list" aria-label={t('settings.siri.listLabel')}>
          {tokens.map((token) => (
            <li key={token.id} className="token-row">
              <div className="token-main">
                <span className="token-name">{token.name}</span>
                <span className="muted">
                  {t('settings.siri.createdOn', { date: date(token.created_at) })}
                  {' · '}
                  {token.last_used_at
                    ? t('settings.siri.lastUsed', { date: date(token.last_used_at) })
                    : t('settings.siri.neverUsed')}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-small"
                aria-label={t('settings.siri.revokeLabel', { name: token.name })}
                onClick={() => setRevoking(token)}
              >
                {t('settings.siri.revoke')}
              </button>
            </li>
          ))}
        </ul>
      )}

      {revoking ? (
        <ConfirmDialog title={t('settings.siri.revokeTitle')} onClose={closeRevoke}>
          <div className="auth-form">
            <p className="muted">{t('settings.siri.revokeText', { name: revoking.name })}</p>
            {revokeError ? (
              <p className="alert alert-error" role="alert">
                {revokeError}
              </p>
            ) : null}
            <button type="button" className="btn btn-danger" onClick={() => void confirmRevoke()} disabled={busy}>
              {t('settings.siri.revoke')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={closeRevoke} disabled={busy}>
              {t('notebook.cancel')}
            </button>
          </div>
        </ConfirmDialog>
      ) : null}

      {toast ? <Toast message={toast} onClose={closeToast} /> : null}
    </div>
  )
}
