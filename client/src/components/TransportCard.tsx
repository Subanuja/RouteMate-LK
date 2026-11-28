import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type TransportCardProps = {
  title: string
  description: string
  icon: ReactNode
  href: string
}

export function TransportCard({
  title,
  description,
  icon,
  href,
}: TransportCardProps) {
  return (
    <article className="transport-card">
      <div className="card-icon" aria-hidden="true">
        {icon}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <Link className="text-link" to={href}>
        Open journey planner
      </Link>
    </article>
  )
}
