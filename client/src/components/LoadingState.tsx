import { LoaderCircle } from 'lucide-react'

type LoadingStateProps = {
  label: string
}

export function LoadingState({ label }: LoadingStateProps) {
  return (
    <div className="state-panel is-loading" role="status">
      <div className="skeleton-line" />
      <div className="skeleton-line is-short" />
      <LoaderCircle className="spin" size={22} aria-hidden="true" />
      <p>{label}</p>
    </div>
  )
}
