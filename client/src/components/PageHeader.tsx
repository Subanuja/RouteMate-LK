import { usePageTitle } from '../hooks/usePageTitle'

type PageHeaderProps = {
  eyebrow?: string
  title: string
  description: string
}

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  usePageTitle(`${title} · RouteMate LK`)

  return (
    <header className="page-header">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  )
}
