import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import { useI18n } from '../i18n/LanguageProvider'

export function NotFoundPage() {
  const { t } = useI18n()
  usePageTitle(t('notFound.pageTitle'))

  return (
    <div className="page">
      <div className="section-inner not-found">
        <p className="eyebrow">404</p>
        <h1>{t('notFound.title')}</h1>
        <p>{t('notFound.text')}</p>
        <Link className="btn btn-primary" to="/">
          {t('notFound.home')}
        </Link>
      </div>
    </div>
  )
}
