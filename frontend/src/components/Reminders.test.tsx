import { screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ANA, apiError, mockApi } from '../test/mockApi'
import { renderApp } from '../test/render'

const ENDPOINT = 'https://fcm.googleapis.com/fcm/send/abc'

function reminders(extra: Record<string, unknown> = {}) {
  return {
    body: { enabled: true, local_time: '07:30', weekdays: [1, 3, 5], timezone: ANA.timezone, devices: 1, ...extra },
  }
}

const session = { 'GET /me': { body: { user: ANA } }, 'GET /tokens': { body: { items: [] } } }

function makeSubscription() {
  return {
    endpoint: ENDPOINT,
    toJSON: () => ({ endpoint: ENDPOINT, keys: { p256dh: 'clave-p256dh', auth: 'clave-auth' } }),
    unsubscribe: vi.fn(async () => true),
  }
}

// jsdom no trae push: se simulan el permiso, el service worker y la suscripción.
function stubPush({ permission = 'default', subscribed = false, answer = 'granted' } = {}) {
  let subscription: ReturnType<typeof makeSubscription> | null = subscribed ? makeSubscription() : null
  const registration = {
    pushManager: {
      getSubscription: vi.fn(async () => subscription),
      subscribe: vi.fn(async () => (subscription = makeSubscription())),
    },
  }
  vi.stubGlobal('PushManager', class {})
  vi.stubGlobal('Notification', { permission, requestPermission: vi.fn(async () => answer) })
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: {
      register: vi.fn(async () => registration),
      ready: Promise.resolve(registration),
      getRegistration: vi.fn(async () => registration),
    },
  })
  return registration
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'serviceWorker')
  vi.restoreAllMocks()
})

describe('recordatorios', () => {
  it('muestra la hora y los días guardados', async () => {
    mockApi({ ...session, 'GET /reminders': reminders() })
    renderApp('/ajustes')
    expect(await screen.findByLabelText('Recordarme repasar')).toBeChecked()
    expect(screen.getByLabelText('Hora')).toHaveValue('07:30')
    expect(screen.getByRole('button', { name: 'Lunes' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Martes' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('guarda con los días ordenados y la zona horaria del dispositivo', async () => {
    const calls = mockApi({
      ...session,
      'GET /reminders': reminders(),
      'PUT /reminders': (body) => ({ body: { ...(body as object), devices: 1 } }),
    })
    const { user } = renderApp('/ajustes')
    await user.click(await screen.findByRole('button', { name: 'Domingo' }))
    await user.click(screen.getByRole('button', { name: 'Lunes' }))
    await user.click(screen.getByRole('button', { name: 'Guardar recordatorios' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Recordatorios guardados')
    const put = calls.find((call) => call.method === 'PUT')
    expect(put?.body).toEqual({ enabled: true, local_time: '07:30', weekdays: [3, 5, 7], timezone: expect.any(String) })
  })

  it('sin ningún día no llama a la API', async () => {
    const calls = mockApi({ ...session, 'GET /reminders': reminders({ weekdays: [2] }) })
    const { user } = renderApp('/ajustes')
    await user.click(await screen.findByRole('button', { name: 'Martes' }))
    await user.click(screen.getByRole('button', { name: 'Guardar recordatorios' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Elige al menos un día.')
    expect(calls.some((call) => call.method === 'PUT')).toBe(false)
  })

  it('avisa si están activados pero ningún dispositivo los recibe', async () => {
    mockApi({ ...session, 'GET /reminders': reminders({ devices: 0 }) })
    renderApp('/ajustes')
    expect(await screen.findByText(/activa las notificaciones en este dispositivo/)).toBeInTheDocument()
  })

  it('si no cargan, deja reintentar', async () => {
    let fail = true
    mockApi({
      ...session,
      'GET /reminders': () => (fail ? apiError(500, 'unknown') : reminders()),
    })
    const { user } = renderApp('/ajustes')
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar tus recordatorios.')
    fail = false
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByLabelText('Hora')).toHaveValue('07:30')
  })
})

describe('notificaciones en este dispositivo', () => {
  it('sin soporte de push lo explica', async () => {
    mockApi({ ...session, 'GET /reminders': reminders() })
    renderApp('/ajustes')
    expect(await screen.findByText('Este navegador no admite notificaciones.')).toBeInTheDocument()
  })

  it('en iPhone sin instalar pide añadirla a la pantalla de inicio', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')
    mockApi({ ...session, 'GET /reminders': reminders() })
    renderApp('/ajustes')
    expect(await screen.findByText(/añade CompaBook a la pantalla de inicio/)).toBeInTheDocument()
  })

  it('activa: pide permiso, se suscribe y lo registra en la cuenta', async () => {
    const registration = stubPush()
    const calls = mockApi({
      ...session,
      'GET /reminders': reminders({ devices: 0 }),
      'GET /push/vapid-public-key': { body: { public_key: 'AAAA' } },
      'POST /push/subscriptions': { body: { ok: true } },
    })
    const { user } = renderApp('/ajustes')
    await user.click(await screen.findByRole('button', { name: 'Activar notificaciones' }))
    expect(await screen.findByText('Este dispositivo recibe tus recordatorios.')).toBeInTheDocument()
    expect(registration.pushManager.subscribe).toHaveBeenCalledOnce()
    expect(calls.find((call) => call.path === '/push/subscriptions')?.body).toEqual({
      endpoint: ENDPOINT,
      keys: { p256dh: 'clave-p256dh', auth: 'clave-auth' },
    })
  })

  it('si niega el permiso, explica cómo permitirlo y no se suscribe', async () => {
    const registration = stubPush({ answer: 'denied' })
    mockApi({ ...session, 'GET /reminders': reminders() })
    const { user } = renderApp('/ajustes')
    await user.click(await screen.findByRole('button', { name: 'Activar notificaciones' }))
    expect(await screen.findByText(/Bloqueaste las notificaciones/)).toBeInTheDocument()
    expect(registration.pushManager.subscribe).not.toHaveBeenCalled()
  })

  it('sin claves VAPID en el servidor muestra el error', async () => {
    stubPush()
    mockApi({
      ...session,
      'GET /reminders': reminders(),
      'GET /push/vapid-public-key': apiError(503, 'push_unavailable'),
    })
    const { user } = renderApp('/ajustes')
    await user.click(await screen.findByRole('button', { name: 'Activar notificaciones' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Las notificaciones no están disponibles ahora mismo.')
  })

  it('un dispositivo ya suscrito se asocia a la cuenta y puede enviar una prueba', async () => {
    stubPush({ permission: 'granted', subscribed: true })
    const calls = mockApi({
      ...session,
      'GET /reminders': reminders(),
      'POST /push/subscriptions': { body: { ok: true } },
      'POST /push/test': { body: { sent: 1, expired: 0, failed: 0 } },
    })
    const { user } = renderApp('/ajustes')
    await user.click(await screen.findByRole('button', { name: 'Enviar aviso de prueba' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Aviso de prueba enviado')
    expect(calls.some((call) => call.method === 'POST' && call.path === '/push/subscriptions')).toBe(true)
    expect(calls.find((call) => call.path === '/push/test')?.body).toEqual({ endpoint: ENDPOINT })
  })

  it('desactivar lo da de baja en la cuenta y en el navegador', async () => {
    const registration = stubPush({ permission: 'granted', subscribed: true })
    const calls = mockApi({
      ...session,
      'GET /reminders': reminders(),
      'POST /push/subscriptions': { body: { ok: true } },
      'DELETE /push/subscriptions': { body: { ok: true } },
    })
    const { user } = renderApp('/ajustes')
    const subscription = await registration.pushManager.getSubscription()
    await user.click(await screen.findByRole('button', { name: 'Desactivar en este dispositivo' }))
    expect(await screen.findByRole('button', { name: 'Activar notificaciones' })).toBeInTheDocument()
    expect(calls.find((call) => call.method === 'DELETE')?.body).toEqual({ endpoint: ENDPOINT })
    await waitFor(() => expect(subscription?.unsubscribe).toHaveBeenCalled())
  })
})
