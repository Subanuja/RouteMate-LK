import { usePageTitle } from '../hooks/usePageTitle'

type PageHeaderProps = {
  eyebrow?: string
  title: string
  description: string
  tone?: 'planner' | 'schedules' | 'map' | 'alerts' | 'assistant' | 'tracking'
}

export function PageHeader({ eyebrow, title, description, tone = 'planner' }: PageHeaderProps) {
  usePageTitle(`${title} · RouteMate LK`)

  return (
    <header className={`page-header page-banner page-banner-${tone}`}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  )
}
