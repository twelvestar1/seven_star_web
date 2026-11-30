import { InfoIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type Props = {
  label: string
  tip?: string
  description?: string
  required?: boolean
  error?: string
  className?: string
  children: ReactNode
}

/** Label + optional tip tooltip + description for denser form UX. */
export function FormField({
  label,
  tip,
  description,
  required,
  error,
  className,
  children,
}: Props) {
  return (
    <div
      className={cn(
        'space-y-1.5 animate-[fadeSlide_0.35s_ease-out]',
        className,
      )}
    >
      <div className="flex items-center gap-1.5">
        <span className="text-sm font-semibold text-ink">
          {label}
          {required ? <span className="text-danger"> *</span> : null}
        </span>
        {tip ? (
          <span className="group relative inline-flex">
            <InfoIcon
              className="h-4 w-4 text-ink-subtle transition-colors group-hover:text-brand"
              weight="fill"
              aria-hidden
            />
            <span
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-md border border-line bg-surface px-2.5 py-2 text-xs leading-snug text-ink opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
            >
              {tip}
            </span>
          </span>
        ) : null}
      </div>
      {description ? (
        <p className="text-sm text-ink-muted">{description}</p>
      ) : null}
      {children}
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
