import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

export default function Welcome() {
  const { t } = useTranslation()

  return (
    <div className="welcome">
      <h1 className="display">
        {t('welcome.titleLine1')}
        <br />
        <span className="headline-muted">{t('welcome.titleLine2')}</span>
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
