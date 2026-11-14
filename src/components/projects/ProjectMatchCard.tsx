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
  className?: string
}) {
  return (
    <article
      className={cn(
        'overflow-hidden rounded-2xl border border-line bg-surface shadow-sm',
        className,
      )}
    >
      <div className="border-b border-line bg-linear-to-br from-accent-subtle/60 via-surface to-surface px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {rank != null ? (
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                Match #{rank}
              </p>
            ) : null}
            <h2 className="mt-1 font-display text-xl font-semibold text-ink">
              {item.title}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              {[item.companyName, item.field].filter(Boolean).join(' · ')}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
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
      </div>

      <div className="space-y-4 px-5 py-4">
        <p className="text-sm font-medium text-teal">{item.reason}</p>
        {item.description ? (
          <p className="text-sm leading-relaxed text-ink-muted">
            {item.description}
            {item.description.length >= 180 ? '…' : ''}
          </p>
        ) : null}
        {item.labels && item.labels.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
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

        <div className="flex flex-wrap gap-2 pt-1">
          {primaryAction.to ? (
            <Button to={primaryAction.to} loading={primaryAction.loading}>
              {primaryAction.label}
            </Button>
          ) : (
            <Button
              type="button"
              loading={primaryAction.loading}
              onClick={primaryAction.onClick}
            >
              {primaryAction.label}
            </Button>
          )}
          <Button variant="secondary" to={detailTo}>
            View details
          </Button>
        </div>
      </div>
    </article>
  )
}
