import type { ReactNode } from 'react'
import { Button } from '../ui/Button'
import { Chip } from '../ui/Chip'
import { cn } from '../../lib/cn'

export type ProjectMatch = {
  projectId: string
  title: string
  reason: string
  score?: number
  field?: string
  companyName?: string
  description?: string
  isPaid?: boolean
  compensation?: string | null
  labels?: string[]
}

export function ProjectMatchCard({
  item,
  rank,
  primaryAction,
  detailTo,
  footer,
  className,
}: {
  item: ProjectMatch
  rank?: number
  primaryAction: {
    label: string
    to?: string
    onClick?: () => void
    loading?: boolean
  }
  detailTo: string
  /** Small line under the actions (e.g. "Already have an account? Log in"). */
  footer?: ReactNode
  className?: string
}) {
  const top = rank === 1
  return (
    <article
      className={cn(
        'group/match relative flex h-full flex-col overflow-hidden rounded-2xl border bg-surface',
        'shadow-[0_1px_0_rgba(0,0,0,0.02),0_14px_30px_-22px_rgba(0,0,0,0.3)]',
        'transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'hover:-translate-y-0.5 hover:shadow-[0_1px_0_rgba(0,0,0,0.02),0_22px_40px_-22px_rgba(0,0,0,0.38)] motion-reduce:hover:translate-y-0',
        top ? 'border-brand/35' : 'border-line hover:border-ink/15',
        className,
      )}
    >
      {/* Soft tint behind the header, stronger for the top match */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-32',
          top
            ? 'bg-[radial-gradient(ellipse_at_top_right,rgba(124,92,191,0.16),transparent_65%)]'
            : 'bg-[radial-gradient(ellipse_at_top_right,rgba(124,92,191,0.08),transparent_65%)]',
        )}
      />

      <div className="relative flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          {rank != null ? (
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
              Match #{rank}
            </p>
          ) : (
            <span />
          )}
          <div className="flex flex-wrap justify-end gap-1.5">
            {item.isPaid ? (
              <Chip tone="success">
                {item.compensation ? `Paid · ${item.compensation}` : 'Paid'}
              </Chip>
            ) : (
              <Chip tone="neutral">Unpaid</Chip>
            )}
            {item.field ? <Chip tone="active">{item.field}</Chip> : null}
          </div>
        </div>

        <h2 className="mt-3 font-display text-xl font-semibold leading-snug tracking-[-0.01em] text-ink">
          {item.title}
        </h2>
        {item.companyName || item.field ? (
          <p className="mt-1 text-sm text-ink-muted">
            {[item.companyName, item.field].filter(Boolean).join(' · ')}
          </p>
        ) : null}

        <p className="mt-4 flex gap-2 rounded-lg bg-teal-subtle/60 px-3 py-2 text-sm font-medium leading-snug text-teal">
          {item.reason}
        </p>

        {item.description ? (
          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-muted">
            {item.description}
          </p>
        ) : null}

        {item.labels && item.labels.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {item.labels.slice(0, 4).map((label) => (
              <span
                key={label}
                className="rounded-md bg-paper px-2 py-0.5 text-xs font-medium text-ink-muted"
              >
                {label}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-auto pt-6">
          <div className="flex flex-col gap-2">
            {primaryAction.to ? (
              <Button
                to={primaryAction.to}
                loading={primaryAction.loading}
                className="w-full whitespace-nowrap"
              >
                {primaryAction.label}
              </Button>
            ) : (
              <Button
                type="button"
                loading={primaryAction.loading}
                onClick={primaryAction.onClick}
                className="w-full whitespace-nowrap"
              >
                {primaryAction.label}
              </Button>
            )}
            <Button
              variant="secondary"
              to={detailTo}
              className="w-full whitespace-nowrap"
            >
              View details
            </Button>
          </div>
          {footer ? (
            <p className="mt-3 text-center text-sm text-ink-muted">
              {footer}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  )
}
