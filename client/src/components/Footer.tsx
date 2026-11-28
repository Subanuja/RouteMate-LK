import { Route } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/LanguageProvider'
import type { MessageKey } from '../i18n/messages'

const links: { to: string; label: MessageKey }[] = [
  { to: '/', label: 'nav.home' },
  { to: '/journey-planner', label: 'footer.planner' },
  { to: '/schedules', label: 'nav.schedules' },
  { to: '/routes', label: 'nav.routes' },
  { to: '/universities', label: 'nav.universities' },
  { to: '/map', label: 'nav.map' },
  { to: '/alerts', label: 'nav.alerts' },
  { to: '/assistant', label: 'nav.assistant' },
]

export function Footer() {
  const { t } = useI18n()

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <p className="brand footer-logo">
            <span className="brand-mark" aria-hidden="true">
              <Route size={18} />
            </span>
            <span className="brand-name">{t('brand.title')}</span>
          </p>
          <p>{t('footer.tagline')}</p>
        </div>

        <nav aria-label={t('footer.nav')}>
          <h2>{t('footer.explore')}</h2>
          <ul>
            {links.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{t(link.label)}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2>{t('footer.contact')}</h2>
          <p>{t('footer.contactEmpty')}</p>
        </div>

        <div>
          <h2>{t('footer.project')}</h2>
          <p>{t('footer.projectBody')}</p>
          <p>{t('footer.projectMap')}</p>
        </div>
      </div>
      <p className="footer-note">{t('footer.note')}</p>
    </footer>
  )
}
