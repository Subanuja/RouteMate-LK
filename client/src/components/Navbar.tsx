import { Menu, Route, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import type { LanguageCode } from '../types'
import { LanguageSelector } from './LanguageSelector'

type NavbarProps = {
  language: LanguageCode
  onLanguageChange: (language: LanguageCode) => void
}

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/journey-planner', label: 'Planner', end: false },
  { to: '/schedules', label: 'Schedules', end: false },
  { to: '/routes', label: 'Routes', end: false },
  { to: '/universities', label: 'Universities', end: false },
  { to: '/map', label: 'Map', end: false },
  { to: '/alerts', label: 'Alerts', end: false },
  { to: '/assistant', label: 'AI Assistant', end: false },
]

export function Navbar({ language, onLanguageChange }: NavbarProps) {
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
          <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
        </button>

        <nav
          id="site-nav"
          className={open ? 'site-nav is-open' : 'site-nav'}
          aria-label="Primary"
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
              {link.label}
            </NavLink>
          ))}
          <LanguageSelector value={language} onChange={onLanguageChange} />
        </nav>
      </div>
    </header>
  )
}
