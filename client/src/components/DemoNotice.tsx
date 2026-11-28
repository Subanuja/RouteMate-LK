import { Info } from 'lucide-react'
import type { ReactNode } from 'react'

type DemoNoticeProps = {
  children: ReactNode
}

export function DemoNotice({ children }: DemoNoticeProps) {
  return (
    <p className="demo-notice" role="note">
      <Info size={18} aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}
