import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ANA, anonymous, mockApi } from '../test/mockApi'
import { renderApp } from '../test/render'

describe('textos legales', () => {
  it('se leen sin sesión y enlazan entre sí', async () => {
    mockApi(anonymous)
    const { user } = renderApp('/legal/privacidad')
    expect(await screen.findByRole('heading', { level: 1, name: 'Política de privacidad' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Atajo de Siri' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'compabook.app@gmail.com' })[0]).toHaveAttribute(
      'href',
      'mailto:compabook.app@gmail.com',
    )
    const tabs = screen.getByRole('navigation', { name: 'Textos legales' })
    await user.click(within(tabs).getByRole('link', { name: 'Cookies' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Política de cookies' })).toBeInTheDocument()
    expect(screen.getByText(/cb_session/)).toBeInTheDocument()
  })

  it('se leen con sesión', async () => {
    mockApi({ 'GET /me': { body: { user: ANA } } })
    renderApp('/legal/terminos')
    expect(await screen.findByRole('heading', { level: 1, name: 'Términos de uso' })).toBeInTheDocument()
  })

  it('un texto que no existe lleva a la privacidad', async () => {
    mockApi(anonymous)
    renderApp('/legal/otra')
    expect(await screen.findByRole('heading', { level: 1, name: 'Política de privacidad' })).toBeInTheDocument()
  })

  it('el registro enlaza a los términos y a la privacidad', async () => {
    mockApi(anonymous)
    renderApp('/registro')
    expect((await screen.findAllByRole('link', { name: /^Términos/ }))[0]).toHaveAttribute('href', '/legal/terminos')
    expect(screen.getAllByRole('link', { name: /^Privacidad/ })[0]).toHaveAttribute('href', '/legal/privacidad')
  })
})
