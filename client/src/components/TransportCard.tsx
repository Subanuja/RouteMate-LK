import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type TransportCardProps = {
  title: string
  description: string
  icon: ReactNode
  href: string
  image?: string
  imageAlt?: string
}

export function TransportCard({
  title,
  description,
  icon,
  href,
  image,
  imageAlt,
}: TransportCardProps) {
  return (
    <article className={image ? 'transport-card has-photo' : 'transport-card'}>
      {image ? <img className="transport-photo" src={image} alt={imageAlt ?? ''} /> : null}
      <div className="transport-copy">
        {image ? null : (
          <div className="card-icon" aria-hidden="true">
            {icon}
          </div>
        )}
        <h3>{title}</h3>
        <p>{description}</p>
        <Link className="text-link" to={href}>
          Open journey planner
        </Link>
      </div>
    </article>
  )
}
