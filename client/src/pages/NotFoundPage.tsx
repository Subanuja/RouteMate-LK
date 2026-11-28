import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Page not found · RouteMate LK')

  return (
    <div className="page">
      <div className="section-inner not-found">
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p>That address does not match a page in RouteMate LK.</p>
        <Link className="btn btn-primary" to="/">
          Back to home
        </Link>
      </div>
    </div>
  )
}
