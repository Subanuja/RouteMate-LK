import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  description: string
  icon?: ReactNode
}

export function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <div className="state-panel">
      {icon ? <div className="state-icon">{icon}</div> : null}
      <p className="state-title">{title}</p>
      <p>{description}</p>
    </div>
  )
}
