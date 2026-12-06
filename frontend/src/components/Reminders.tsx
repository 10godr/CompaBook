import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'

import { api } from '../api'
import { errorMessage } from '../errors'
import {
  currentSubscription,
  deviceTimezone,
  pushBlock,
  subscribe,
  subscriptionBody,
  type PushBlock,
} from '../push'
import Toast from './Toast'

interface ReminderState {
  enabled: boolean
  local_time: string
  weekdays: number[]
  timezone: string
  devices: number
}

// 1 = lunes … 7 = domingo, como en la API.
const DAYS = [1, 2, 3, 4, 5, 6, 7]

// Estado de las notificaciones en este dispositivo.
type Device = 'checking' | 'on' | 'off' | PushBlock

// Dos tarjetas de Ajustes (design.md §7): «Recordatorios» (hora y días, de la cuenta)
// y «Notificaciones» (este dispositivo: activar, probar, desactivar).
export default function Reminders() {
  const { t } = useTranslation()
  const [saved, setSaved] = useState<ReminderState | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [enabled, setEnabled] = useState(false)
  const [time, setTime] = useState('20:00')
  const [days, setDays] = useState<number[]>(DAYS)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [device, setDevice] = useState<Device>('checking')
  const [deviceError, setDeviceError] = useState('')
  const [deviceBusy, setDeviceBusy] = useState(false)

  const [toast, setToast] = useState('')
  const closeToast = useCallback(() => setToast(''), [])

  const apply = useCallback((state: ReminderState) => {
    setSaved(state)
    setEnabled(state.enabled)
    setTime(state.local_time)
    setDays(state.weekdays)
  }, [])

  // Solo actualiza cuántos dispositivos hay, sin tocar lo que el usuario está editando.
  const refreshDevices = useCallback(async () => {
    try {
      const state = await api<ReminderState>('/reminders')
      setSaved((current) => (current ? { ...current, devices: state.devices } : state))
    } catch {
      // El número se corrige la próxima vez que se abra Ajustes.
    }
  }, [])

  const load = useCallback(async () => {
    setLoadError(false)
    try {
      apply(await api<ReminderState>('/reminders'))
    } catch {
      setLoadError(true)
    }
  }, [apply])

  useEffect(() => {
    let active = true
    async function start() {
      const block = pushBlock()
      if (block) {
        setDevice(block)
      } else {
        const subscription = await currentSubscription().catch(() => null)
        if (subscription) {
          // Si otra cuenta usó este dispositivo, la suscripción pasa a esta (contrato de la API).
          await api('/push/subscriptions', { method: 'POST', body: subscriptionBody(subscription) }).catch(() => {})
        }
        if (active) setDevice(subscription ? 'on' : 'off')
      }
      if (active) await load()
    }
    void start()
    return () => {
      active = false
    }
  }, [load])

  function toggleDay(day: number) {
    setFormError('')
    setDays((current) => (current.includes(day) ? current.filter((d) => d !== day) : [...current, day].sort((a, b) => a - b)))
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (days.length === 0) return setFormError(t('settings.reminders.noDays'))
    setFormError('')
    setSaving(true)
    try {
      const state = await api<ReminderState>('/reminders', {
        method: 'PUT',
        body: { enabled, local_time: time, weekdays: days, timezone: deviceTimezone() },
      })
      apply(state)
      setToast(t('settings.reminders.saved'))
    } catch (failure) {
      setFormError(errorMessage(t, failure))
    } finally {
      setSaving(false)
    }
  }

  async function activate() {
    setDeviceError('')
    setDeviceBusy(true)
    try {
      // El permiso se pide lo primero, dentro del toque: Safari lo exige.
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        setDevice(permission === 'denied' ? 'denied' : 'off')
        return
      }
      const { public_key } = await api<{ public_key: string }>('/push/vapid-public-key')
      const subscription = await subscribe(public_key)
      await api('/push/subscriptions', { method: 'POST', body: subscriptionBody(subscription) })
      setDevice('on')
      setToast(t('settings.notifications.activated'))
      await refreshDevices()
    } catch (failure) {
      setDeviceError(errorMessage(t, failure))
    } finally {
      setDeviceBusy(false)
    }
  }

  async function deactivate() {
    setDeviceError('')
    setDeviceBusy(true)
    try {
      const subscription = await currentSubscription()
      if (subscription) {
        await api('/push/subscriptions', { method: 'DELETE', body: { endpoint: subscription.endpoint } }).catch(
          () => {}, // 404: la cuenta ya no lo tenía; igualmente se da de baja aquí.
        )
        await subscription.unsubscribe()
      }
      setDevice('off')
      setToast(t('settings.notifications.deactivated'))
      await refreshDevices()
    } catch (failure) {
      setDeviceError(errorMessage(t, failure))
    } finally {
      setDeviceBusy(false)
    }
  }

  async function sendTest() {
    setDeviceError('')
    setDeviceBusy(true)
    try {
      const subscription = await currentSubscription()
      const result = await api<{ sent: number; expired: number; failed: number }>('/push/test', {
        method: 'POST',
        body: subscription ? { endpoint: subscription.endpoint } : {},
      })
      if (result.sent > 0) setToast(t('settings.notifications.testSent'))
      else setDeviceError(t('settings.notifications.testFailed'))
    } catch (failure) {
      setDeviceError(errorMessage(t, failure))
    } finally {
      setDeviceBusy(false)
    }
  }

  const noDevices = saved !== null && saved.enabled && saved.devices === 0

  return (
    <>
      <form className="card" onSubmit={save} noValidate>
        <h2>{t('settings.reminders.title')}</h2>
        <p className="muted">{t('settings.reminders.description')}</p>

        {loadError ? (
          <>
            <p className="alert alert-error" role="alert">
              {t('settings.reminders.loadError')}
            </p>
            <button type="button" className="btn btn-outline" onClick={() => void load()}>
              {t('notebook.retry')}
            </button>
          </>
        ) : saved === null ? (
          <p className="muted">{t('common.loading')}</p>
        ) : (
          <>
            <label className="check check-switch">
              <span>{t('settings.reminders.enabled')}</span>
              <input type="checkbox" role="switch" className="switch" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
            </label>

            <div className="field">
              <label className="field-label" htmlFor="reminder-time">
                {t('settings.reminders.time')}
              </label>
              <input
                id="reminder-time"
                type="time"
                className="input input-time"
                value={time}
                required
                onChange={(event) => event.target.value && setTime(event.target.value)}
              />
            </div>

            <fieldset className="field days">
              <legend className="field-label">{t('settings.reminders.days')}</legend>
              <div className="day-chips">
                {DAYS.map((day) => (
                  <button
                    key={day}
                    type="button"
                    className="day-chip"
                    aria-pressed={days.includes(day)}
                    aria-label={t(`settings.reminders.dayNames.${day}`)}
                    onClick={() => toggleDay(day)}
                  >
                    {t(`settings.reminders.dayInitials.${day}`)}
                  </button>
                ))}
              </div>
            </fieldset>

            {formError ? (
              <p className="alert alert-error" role="alert">
                {formError}
              </p>
            ) : null}
            {noDevices ? <p className="alert alert-warning">{t('settings.reminders.noDevices')}</p> : null}

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {t('settings.reminders.save')}
            </button>
          </>
        )}
      </form>

      <div className="card">
        <h2>{t('settings.notifications.title')}</h2>
        {device === 'checking' ? <p className="muted">{t('common.loading')}</p> : null}
        {device === 'needs_install' || device === 'unsupported' || device === 'denied' ? (
          <p className="alert alert-warning">{t(`settings.notifications.${device}`)}</p>
        ) : null}
        {device === 'off' ? (
          <>
            <p className="muted">{t('settings.notifications.off')}</p>
            <button type="button" className="btn btn-primary" onClick={() => void activate()} disabled={deviceBusy}>
              {t('settings.notifications.activate')}
            </button>
          </>
        ) : null}
        {device === 'on' ? (
          <>
            <p className="muted">{t('settings.notifications.on')}</p>
            <button type="button" className="btn btn-outline" onClick={() => void sendTest()} disabled={deviceBusy}>
              {t('settings.notifications.test')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => void deactivate()} disabled={deviceBusy}>
              {t('settings.notifications.deactivate')}
            </button>
          </>
        ) : null}
        {deviceError ? (
          <p className="alert alert-error" role="alert">
            {deviceError}
          </p>
        ) : null}
        {saved !== null && saved.devices > 0 && device !== 'checking' ? (
          <p className="muted">{t('settings.notifications.devices', { count: saved.devices })}</p>
        ) : null}
      </div>

      {toast ? <Toast message={toast} onClose={closeToast} /> : null}
    </>
  )
}
