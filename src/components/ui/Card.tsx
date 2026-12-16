import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

/** Interactive list items only — not for static marketing blocks. */
export function Card({
  title,
  description,
  meta,
  href,
  onClick,
  children,
  className,
}: {
  title: string
  description?: string
  meta?: ReactNode
  href?: string
  onClick?: () => void
  children?: ReactNode
  className?: string
}) {
  const body = (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <h2 className="min-w-0 break-words text-lg font-semibold text-ink">{title}</h2>
        {meta ? <div className="flex min-w-0 flex-wrap items-center gap-2">{meta}</div> : null}
      </div>
      {description ? (
        <p className="mt-2 break-words text-sm text-ink-muted">{description}</p>
      ) : null}
      {children}
    </>
  )

  const shell =
    'block rounded-lg border border-line bg-surface p-4 shadow-sm transition-colors hover:border-ink-subtle md:p-6'

  if (href) {
    return (
      <Link to={href} className={cn(shell, className)}>
        {body}
      </Link>
    )
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(shell, 'w-full text-left', className)}
      >
        {body}
      </button>
    )
  }

  return <article className={cn(shell, className)}>{body}</article>
}
