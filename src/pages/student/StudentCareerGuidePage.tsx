import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { ListSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'
import { cn } from '../../lib/cn'

type CareerGuide = {
  id: string
  title: string
  photoKey: string | null
  photoUrl?: string | null
  field: string
  description: string
  linkUrl?: string | null
}

export function StudentCareerGuidePage() {
  const [fieldFilter, setFieldFilter] = useState<string>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const { data, isLoading, error } = useQuery({
    queryKey: ['career-guides'],
    queryFn: () =>
      api<{ careerGuides: CareerGuide[]; fields: string[] }>('/career-guides'),
  })

  const careerGuides = data?.careerGuides ?? []
  const fields = data?.fields ?? []

  const activeFields = useMemo(
    () => fields.filter((f) => careerGuides.some((g) => g.field === f)),
    [fields, careerGuides],
  )

  const visible = useMemo(() => {
    if (fieldFilter === 'all') return careerGuides
    return careerGuides.filter((g) => g.field === fieldFilter)
  }, [careerGuides, fieldFilter])

  const errorMessage =
    error instanceof ApiError
      ? error.message
      : error
        ? 'Could not load the Career Guide.'
        : null

  return (
    <AppShell>
      <div className="animate-[fadeRise_350ms_ease-out]">
        <PageHeader
          title="Career Guide"
          description="Explore real career pathways across industries — what roles look like day to day and how students get started."
        />

        {errorMessage ? (
          <Alert variant="danger" title="Something went wrong" className="mt-6">
            {errorMessage}
          </Alert>
        ) : null}

        {isLoading ? (
          <div className="mt-8">
            <ListSkeleton count={6} />
          </div>
        ) : careerGuides.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="Career Guide coming soon"
              description="Pathway guides will appear here once published."
            />
          </div>
        ) : (
          <>
            {activeFields.length > 0 ? (
              <div
                className="mt-6 flex flex-wrap gap-2"
                role="group"
                aria-label="Filter Career Guide by field"
              >
                <button
                  type="button"
                  onClick={() => setFieldFilter('all')}
                  aria-pressed={fieldFilter === 'all'}
                  className={cn(
                    'min-h-9 rounded-full px-3.5 text-xs font-semibold transition-colors',
                    fieldFilter === 'all'
                      ? 'bg-brand text-white'
                      : 'border border-line bg-surface text-ink-muted hover:text-ink',
                  )}
                >
                  All ({careerGuides.length})
                </button>
                {activeFields.map((field) => {
                  const count = careerGuides.filter((g) => g.field === field).length
                  const active = fieldFilter === field
                  return (
                    <button
                      key={field}
                      type="button"
                      onClick={() => setFieldFilter(field)}
                      aria-pressed={active}
                      className={cn(
                        'min-h-9 rounded-full px-3.5 text-xs font-semibold transition-colors',
                        active
                          ? 'bg-brand text-white'
                          : 'border border-line bg-surface text-ink-muted hover:text-ink',
                      )}
                    >
                      {field} ({count})
                    </button>
                  )
                })}
              </div>
            ) : null}

            {visible.length === 0 ? (
              <p className="mt-8 text-sm text-ink-muted">
                No guides in this field yet.
              </p>
            ) : (
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((guide) => {
                  const expanded = expandedId === guide.id
                  const longDescription = (guide.description ?? '').length > 140
                  const href = guide.linkUrl?.trim() || null

                  const cardBody = (
                    <>
                      <div className="relative h-32 overflow-hidden bg-teal-subtle">
                        {guide.photoUrl ? (
                          <img
                            src={guide.photoUrl}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.03]"
                          />
                        ) : null}
                        <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-surface to-transparent" />
                      </div>
                      <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-teal">
                          {guide.field}
                        </p>
                        <h2 className="mt-1 font-display text-lg font-semibold leading-snug text-ink">
                          {guide.title}
                        </h2>
                        <p
                          className={cn(
                            'mt-2 flex-1 text-sm leading-relaxed text-ink-muted',
                            !expanded && 'line-clamp-3',
                          )}
                        >
                          {guide.description}
                        </p>
                        {!href && longDescription ? (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId((id) =>
                                id === guide.id ? null : guide.id,
                              )
                            }
                            className="mt-3 self-start text-xs font-semibold text-brand hover:underline"
                          >
                            {expanded ? 'Show less' : 'Read more'}
                          </button>
                        ) : null}
                        {href ? (
                          <span className="mt-3 inline-flex items-center text-xs font-semibold text-brand group-hover:underline">
                            Explore pathway →
                          </span>
                        ) : null}
                      </div>
                    </>
                  )

                  return (
                    <li
                      key={guide.id}
                      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition duration-200 hover:-translate-y-0.5 hover:border-teal/35"
                    >
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-1 flex-col"
                        >
                          {cardBody}
                        </a>
                      ) : (
                        cardBody
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </AppShell>
  )
}
