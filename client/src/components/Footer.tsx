import { Route } from 'lucide-react'
import { Link } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home' },
  { to: '/journey-planner', label: 'Journey Planner' },
  { to: '/schedules', label: 'Schedules' },
  { to: '/routes', label: 'Routes' },
  { to: '/universities', label: 'Universities' },
  { to: '/map', label: 'Map' },
  { to: '/alerts', label: 'Alerts' },
  { to: '/assistant', label: 'AI Assistant' },
]

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <p className="brand footer-logo">
            <span className="brand-mark" aria-hidden="true">
              <Route size={18} />
            </span>
            <span className="brand-name">RouteMate LK</span>
          </p>
          <p>
            Plan smarter. Travel easier. A journey planner for buses and trains
            in Sri Lanka.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2>Explore</h2>
          <ul>
            {links.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2>Contact</h2>
          <p>Public contact details have not been added.</p>
        </div>

        <div>
          <h2>Project</h2>
          <p>
            A hackathon project that helps passengers plan public transport in
            Sri Lanka.
          </p>
          <p>
            Journey search, the assistant, and an OpenStreetMap view are
            connected. The map does not track vehicles in real time.
          </p>
        </div>
      </div>
      <p className="footer-note">
        Schedules are demonstration data. The place and university lists are names only, with no surveyed coordinates. Passenger reports stay unverified.
      </p>
    </footer>
  )
}
