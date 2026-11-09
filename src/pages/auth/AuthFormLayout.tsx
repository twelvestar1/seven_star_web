import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PublicShell } from '../../components/layout/PublicShell'

export function AuthFormLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <PublicShell>
      <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
        <Link
          to="/"
          className="font-display text-2xl font-semibold tracking-tight text-brand"
        >
          7 STAR
        </Link>
        <h1 className="mt-6 text-3xl font-semibold text-ink">{title}</h1>
        {description ? (
          <p className="mt-2 text-base text-ink-muted">{description}</p>
        ) : null}
        <div className="mt-8">{children}</div>
        {footer ? <div className="mt-6 text-sm text-ink-muted">{footer}</div> : null}
      </div>
    </PublicShell>
  )
}
