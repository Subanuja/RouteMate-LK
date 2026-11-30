import {
  Bell,
  Calendar,
  GraduationCap,
  House,
  Map,
  Radio,
  Route,
  Signpost,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/LanguageProvider'
import type { MessageKey } from '../i18n/messages'

const links: { to: string; label: MessageKey; icon: typeof House }[] = [
  { to: '/', label: 'nav.home', icon: House },
  { to: '/journey-planner', label: 'footer.planner', icon: Route },
  { to: '/schedules', label: 'nav.schedules', icon: Calendar },
  { to: '/routes', label: 'nav.routes', icon: Signpost },
  { to: '/universities', label: 'nav.universities', icon: GraduationCap },
  { to: '/map', label: 'nav.map', icon: Map },
  { to: '/live-tracking', label: 'footer.live', icon: Radio },
  { to: '/alerts', label: 'nav.alerts', icon: Bell },
  { to: '/assistant', label: 'nav.assistant', icon: Sparkles },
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
          <p className="footer-tagline">{t('footer.tagline')}</p>
          <p className="footer-summary">{t('footer.brandText')}</p>
        </div>

        <nav className="footer-explore" aria-label={t('footer.nav')}>
          <h2>{t('footer.explore')}</h2>
          <ul>
            {links.map((link) => {
              const Icon = link.icon
              return (
                <li key={link.to}>
                  <Link to={link.to}>
                    <Icon size={16} aria-hidden="true" />
                    {t(link.label)}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="footer-contact">
          <h2>{t('footer.contact')}</h2>
          <p>{t('footer.contactEmpty')}</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>{t('footer.copyright')}</p>
      </div>
    </footer>
  )
}
