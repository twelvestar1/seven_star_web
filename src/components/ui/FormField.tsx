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
            <button
              type="button"
              aria-label={`More info about ${label}`}
              className="inline-flex cursor-help items-center rounded-full text-ink-subtle transition-colors hover:text-brand focus-visible:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
            >
              <InfoIcon className="h-4 w-4" weight="fill" aria-hidden />
            </button>
            <span
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 w-60 max-w-[calc(100vw-3rem)] rounded-md border border-line bg-surface px-2.5 py-2 text-xs leading-snug text-ink opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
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
