import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger'

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-white hover:bg-accent-hover border border-transparent',
  secondary:
    'bg-surface/95 border border-brand/30 text-ink hover:bg-accent-subtle hover:border-brand/45',
  tertiary: 'bg-transparent text-brand hover:underline border border-transparent',
  danger: 'bg-danger text-white hover:opacity-90 border border-transparent',
}

type CommonProps = {
  variant?: ButtonVariant
  className?: string
  disabled?: boolean
  children?: ReactNode
}

type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    to?: undefined
  }

type ButtonAsLink = CommonProps &
  Omit<ComponentProps<typeof Link>, 'className' | 'children'> & {
    to: string
  }

export type ButtonProps = ButtonAsButton | ButtonAsLink

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50'

function isLinkProps(props: ButtonProps): props is ButtonAsLink {
  return typeof (props as ButtonAsLink).to === 'string'
}

export function Button(props: ButtonProps) {
  const { variant = 'primary', className, disabled, children } = props
  const classes = cn(base, variantClasses[variant], className)

  if (isLinkProps(props)) {
    const {
      variant: _variant,
      className: _className,
      disabled: _disabled,
      children: _children,
      to,
      ...linkRest
    } = props
    if (disabled) {
      return (
        <span
          className={cn(classes, 'pointer-events-none opacity-50')}
          aria-disabled="true"
        >
          {children}
        </span>
      )
    }
    return (
      <Link to={to} className={classes} {...linkRest}>
        {children}
      </Link>
    )
  }

  const {
    type = 'button',
    variant: _variant,
    className: _className,
    disabled: _disabled,
    children: _children,
    to: _to,
    ...buttonRest
  } = props

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      {...buttonRest}
    >
      {children}
    </button>
  )
}
