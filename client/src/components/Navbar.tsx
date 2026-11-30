import { Menu, Route, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useI18n } from '../i18n/LanguageProvider'
import type { MessageKey } from '../i18n/messages'
import { LanguageSelector } from './LanguageSelector'

const links: { to: string; label: MessageKey; end: boolean }[] = [
  { to: '/', label: 'nav.home', end: true },
  { to: '/journey-planner', label: 'nav.planner', end: false },
  { to: '/schedules', label: 'nav.schedules', end: false },
  { to: '/routes', label: 'nav.routes', end: false },
  { to: '/universities', label: 'nav.universities', end: false },
  { to: '/map', label: 'nav.map', end: false },
  { to: '/live-tracking', label: 'nav.live', end: false },
  { to: '/alerts', label: 'nav.alerts', end: false },
  { to: '/assistant', label: 'nav.assistant', end: false },
  { to: '/data-coverage', label: 'nav.coverage', end: false },
]

export function Navbar() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const firstLinkRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    firstLinkRef.current?.focus()
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="site-header">
      <div className="nav-inner">
        <NavLink to="/" className="brand" end>
          <span className="brand-mark" aria-hidden="true">
            <Route size={18} />
          </span>
          <span className="brand-name">RouteMate LK</span>
        </NavLink>

        <button
          ref={toggleRef}
          className="nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((current) => !current)}
        >
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          <span className="visually-hidden">{open ? t('nav.close') : t('nav.open')}</span>
        </button>

        <nav
          id="site-nav"
          className={open ? 'site-nav is-open' : 'site-nav'}
          aria-label={t('nav.primary')}
        >
          {links.map((link, index) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              ref={index === 0 ? firstLinkRef : undefined}
              className={({ isActive }) =>
                [
                  'nav-link',
                  link.to === '/assistant' ? 'nav-link-ai' : '',
                  isActive ? 'is-active' : '',
                ]
                  .filter(Boolean)
                  .join(' ')
              }
              onClick={() => setOpen(false)}
            >
              {t(link.label)}
            </NavLink>
          ))}
          <LanguageSelector />
        </nav>
      </div>
    </header>
  )
}
