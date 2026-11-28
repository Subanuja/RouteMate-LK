import { Outlet } from 'react-router-dom'
import { useI18n } from '../i18n/LanguageProvider'
import { API_BASE_URL } from '../services/api'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function Layout() {
  const { t } = useI18n()

  return (
    <div className="site" data-api-base-url={API_BASE_URL}>
      <a className="skip-link" href="#main">
        {t('nav.skip')}
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="site-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
