import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import Logo from '../components/Logo'

export default function Welcome() {
  const { t } = useTranslation()

  return (
    <div className="welcome">
      <Logo size={72} className="logo welcome-logo" />
      <h1 className="display">
        {t('welcome.titleLine1')}{' '}
        <span className="marker">{t('welcome.titleLine2')}</span>
      </h1>
      <div className="stack">
        <Link to="/registro" className="btn btn-primary">
          {t('welcome.register')}
        </Link>
        <Link to="/entrar" className="btn btn-outline">
          {t('welcome.login')}
        </Link>
      </div>
    </div>
  )
}
