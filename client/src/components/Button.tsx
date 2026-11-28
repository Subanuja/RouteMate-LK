import type { ReactNode, Ref } from 'react'

type ButtonProps = {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost'
  type?: 'button' | 'submit'
  onClick?: () => void
  disabled?: boolean
  fullWidth?: boolean
  iconOnly?: boolean
  ariaLabel?: string
  ariaExpanded?: boolean
  ariaControls?: string
  buttonRef?: Ref<HTMLButtonElement>
}

export function Button({
  children,
  variant = 'primary',
  type = 'button',
  onClick,
  disabled = false,
  fullWidth = false,
  iconOnly = false,
  ariaLabel,
  ariaExpanded,
  ariaControls,
  buttonRef,
}: ButtonProps) {
  const className = [
    'btn',
    `btn-${variant}`,
    fullWidth ? 'btn-block' : '',
    iconOnly ? 'btn-icon' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      ref={buttonRef}
      className={className}
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
    >
      {children}
    </button>
  )
}
