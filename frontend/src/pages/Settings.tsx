import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { api } from '../api'
import { useAuth, type User } from '../auth/context'
import ChangePasswordForm from '../components/ChangePasswordForm'
import DeleteAccount from '../components/DeleteAccount'
import Reminders from '../components/Reminders'
import Segmented from '../components/Segmented'
import SiriTokens from '../components/SiriTokens'
import { type Language, setLanguage } from '../i18n'
import { LEGAL_KEYS } from '../legal/content'
import { getThemePreference, setThemePreference, type ThemePreference } from '../theme'

const LANGUAGES: Language[] = ['es', 'en']
const THEMES: ThemePreference[] = ['system', 'dark', 'light']

export default function Settings() {
  const { t, i18n } = useTranslation()
  const { user, setUser, logout } = useAuth()
  const [theme, setTheme] = useState(getThemePreference)

  async function changeLanguage(language: Language) {
    setLanguage(language)
    try {
      // Con sesión manda el idioma de la cuenta: se guarda para los correos y los avisos.
      const data = await api<{ user: User }>('/me', { method: 'PATCH', body: { language } })
      setUser(data.user)
    } catch {
      // El idioma ya cambió en este dispositivo; se sincroniza la próxima vez que se cambie.
    }
  }

  return (
    <>
      <h1>{t('settings.title')}</h1>

      <div className="card settings-prefs">
        <div className="setting-row">
          <span className="setting-label" id="language-label">
            {t('settings.language')}
          </span>
          <Segmented
            label={t('settings.language')}
            labelledBy="language-label"
            value={i18n.language as Language}
            options={LANGUAGES.map((language) => ({ value: language, label: t(`languages.${language}`) }))}
            onChange={(language) => void changeLanguage(language)}
          />
        </div>
        <div className="setting-row setting-row-stack">
          <span className="setting-label" id="theme-label">
            {t('settings.theme')}
          </span>
          <Segmented
            label={t('settings.theme')}
            labelledBy="theme-label"
            value={theme}
            options={THEMES.map((preference) => ({ value: preference, label: t(`settings.themeOptions.${preference}`) }))}
            onChange={(preference) => {
              setThemePreference(preference)
              setTheme(preference)
            }}
          />
        </div>
      </div>

      <Reminders />
      <SiriTokens />

      <div className="card">
        <h2>{t('settings.session')}</h2>
        <p className="muted">{t('settings.signedInAs', { email: user?.email })}</p>
        <button type="button" className="btn btn-outline" onClick={() => void logout()}>
          {t('settings.logout')}
        </button>
      </div>

      <ChangePasswordForm />
      <DeleteAccount />

      <div className="card">
        <h2>{t('legal.title')}</h2>
        <nav className="settings-links" aria-label={t('legal.label')}>
          {LEGAL_KEYS.map((key) => (
            <Link key={key} to={`/legal/${key}`} className="btn btn-glass btn-chip">
              {t(`legal.${key}`)}
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}
