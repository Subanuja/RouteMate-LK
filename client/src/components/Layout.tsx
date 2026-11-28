import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { API_BASE_URL } from '../services/api'
import type { LanguageCode } from '../types'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function Layout() {
  const [language, setLanguage] = useState<LanguageCode>('en')

  return (
    <div className="site" data-api-base-url={API_BASE_URL}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar language={language} onLanguageChange={setLanguage} />
      {language !== 'en' ? (
        <p className="lang-note" role="status">
          Sinhala and Tamil translations are not available yet. The pages stay
          in English.
        </p>
      ) : null}
      <main id="main" tabIndex={-1} className="site-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
