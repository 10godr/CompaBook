import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ANA, apiError, mockApi } from '../test/mockApi'
import { renderApp } from '../test/render'

const REMINDERS = {
  body: { enabled: false, local_time: '20:00', weekdays: [1, 2, 3, 4, 5, 6, 7], timezone: ANA.timezone, devices: 0 },
}
const base = { 'GET /me': { body: { user: ANA } }, 'GET /reminders': REMINDERS }
const IPHONE = { id: 'tok-1', name: 'iPhone', created_at: '2026-12-01T12:00:00Z', last_used_at: null }
const SECRET = 'cb_valor-secreto-de-prueba'

async function card() {
  return (await screen.findByRole('heading', { name: 'Atajo de Siri' })).closest('.card') as HTMLElement
}

describe('Atajo de Siri en Ajustes', () => {
  it('sin tokens lo dice y enlaza a la guía', async () => {
    mockApi({ ...base, 'GET /tokens': { body: { items: [] } } })
    renderApp('/ajustes')
    const box = await card()
    expect(await within(box).findByText('No tienes ningún token.')).toBeInTheDocument()
    expect(within(box).getByRole('link', { name: 'Cómo crear el atajo' })).toHaveAttribute('href', '/ajustes/siri')
  })

  it('crea un token, lo muestra una vez y al cerrarlo ya no se ve', async () => {
    let items: unknown[] = []
    const calls = mockApi({
      ...base,
      'GET /tokens': () => ({ body: { items } }),
      'POST /tokens': () => {
        items = [IPHONE]
        return { status: 201, body: { ...IPHONE, token: SECRET } }
      },
    })
    const { user } = renderApp('/ajustes')
    const box = await card()
    await user.click(within(box).getByRole('button', { name: 'Crear token' }))
    expect(await within(box).findByText(`Bearer ${SECRET}`)).toBeInTheDocument()
    expect(within(box).getByText(/no se volverá a mostrar/)).toBeInTheDocument()
    expect(calls.find((call) => call.method === 'POST')?.body).toEqual({ name: 'iPhone' })
    expect(await within(box).findByText('iPhone')).toBeInTheDocument()

    await user.click(within(box).getByRole('button', { name: 'Ya lo copié' }))
    expect(within(box).queryByText(`Bearer ${SECRET}`)).not.toBeInTheDocument()
  })

  it('sin nombre no llama a la API', async () => {
    const calls = mockApi({ ...base, 'GET /tokens': { body: { items: [] } } })
    const { user } = renderApp('/ajustes')
    const box = await card()
    await user.clear(within(box).getByLabelText('Nombre del dispositivo'))
    await user.click(within(box).getByRole('button', { name: 'Crear token' }))
    expect(await within(box).findByRole('alert')).toHaveTextContent('Escribe un nombre para reconocerlo.')
    expect(calls.some((call) => call.method === 'POST')).toBe(false)
  })

  it('con 5 tokens explica que hay que revocar uno', async () => {
    mockApi({
      ...base,
      'GET /tokens': { body: { items: [IPHONE] } },
      'POST /tokens': apiError(409, 'too_many_tokens'),
    })
    const { user } = renderApp('/ajustes')
    const box = await card()
    await user.click(within(box).getByRole('button', { name: 'Crear token' }))
    expect(await within(box).findByRole('alert')).toHaveTextContent('Ya tienes 5 tokens.')
  })

  it('muestra cuándo se creó y si se ha usado', async () => {
    mockApi({
      ...base,
      'GET /tokens': {
        body: { items: [IPHONE, { ...IPHONE, id: 'tok-2', name: 'iPad', last_used_at: '2026-12-03T12:00:00Z' }] },
      },
    })
    renderApp('/ajustes')
    const box = await card()
    const list = await within(box).findByRole('list', { name: 'Tus tokens' })
    expect(list).toHaveTextContent('Creado el 1 dic 2026 · sin usar')
    expect(list).toHaveTextContent('usado el 3 dic 2026')
  })

  it('revocar pide confirmación y lo quita de la lista', async () => {
    let items: unknown[] = [IPHONE]
    const calls = mockApi({
      ...base,
      'GET /tokens': () => ({ body: { items } }),
      'DELETE /tokens/tok-1': () => {
        items = []
        return { body: { ok: true } }
      },
    })
    const { user } = renderApp('/ajustes')
    const box = await card()
    await user.click(await within(box).findByRole('button', { name: 'Revocar iPhone' }))
    const dialog = await screen.findByRole('dialog', { name: '¿Revocar este token?' })
    expect(calls.some((call) => call.method === 'DELETE')).toBe(false)
    await user.click(within(dialog).getByRole('button', { name: 'Revocar' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Token revocado')
    await waitFor(() => expect(within(box).getByText('No tienes ningún token.')).toBeInTheDocument())
  })

  it('cancelar no revoca', async () => {
    const calls = mockApi({ ...base, 'GET /tokens': { body: { items: [IPHONE] } } })
    const { user } = renderApp('/ajustes')
    const box = await card()
    await user.click(await within(box).findByRole('button', { name: 'Revocar iPhone' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(calls.some((call) => call.method === 'DELETE')).toBe(false)
  })
})

describe('guía del atajo', () => {
  it('enseña la dirección del propio dominio y los pasos', async () => {
    mockApi(base)
    renderApp('/ajustes/siri')
    expect(await screen.findByRole('heading', { name: 'Crear el atajo de Siri' })).toBeInTheDocument()
    expect(screen.getByText(`${window.location.origin}/api/v1/siri/concepts`)).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3 + 8 + 4)
    expect(screen.getByText(/no lo compartas/)).toBeInTheDocument()
    // Cada valor que se pega tiene su botón Copiar, incluido el nombre que Siri reconoce.
    for (const value of ['Authorization', 'text', 'message', 'Añadir a Compa Book']) {
      expect(screen.getByText(value, { selector: 'code' })).toBeInTheDocument()
    }
    expect(screen.getAllByRole('button', { name: 'Copiar' })).toHaveLength(5)
    expect(screen.getByRole('link', { name: /Añadir atajo/ })).toHaveAttribute(
      'href',
      'https://www.icloud.com/shortcuts/7c4b8261912f4cafbb8138fab4f6567f',
    )
  })

  it('sin sesión lleva a la bienvenida', async () => {
    mockApi({ 'GET /me': apiError(401, 'unauthorized') })
    renderApp('/ajustes/siri')
    await waitFor(() => expect(window.location.pathname).toBe('/bienvenida'))
  })
})
