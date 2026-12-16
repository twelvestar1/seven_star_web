import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { ArrowRightIcon, BuildingsIcon, CalendarDotsIcon, CurrencyDollarIcon } from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
import { ListSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { formatSubmittedAt } from '../../lib/dates'
import { DUMMY_PROJECTS } from '../../data/dummy'

type Participation = {
  id: string
  project_id: string
  status: string
  title: string
  company_name: string
  field?: string
  deadline: string | null
  submitted_at?: string | null
}

const CURRENTLY_WORKING_STATUSES = new Set([
  'requested',
  'awaiting_parent',
  'approved',
  'in_progress',
  'submitted',
])

function labelForStatus(status: string): string {
  switch (status) {
    case 'awaiting_parent':
      return 'Awaiting parent approval'
    case 'approved':
      return 'Approved — ready to start'
    case 'in_progress':
      return 'In progress'
    case 'submitted':
      return 'Submitted'
    case 'requested':
      return 'Requested'
    default:
      return status.replace(/_/g, ' ')
  }
}

type ApiProject = {
  id: string
  title: string
  field: string
  description: string
  company_name: string
  is_paid: boolean
  compensation_amount: string | number | null
  currency: string | null
  deadline: string | null
  labels: string[] | string
}

function parseLabels(labels: string[] | string): string[] {
  if (Array.isArray(labels)) return labels.filter(Boolean)
  try {
    const parsed = JSON.parse(labels) as unknown
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

export function ProjectsPage() {
  const [query, setQuery] = useState('')
  const [field, setField] = useState('')

  const [debouncedQuery, setDebouncedQuery] = useState(query)
  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query), 200)
    return () => window.clearTimeout(t)
  }, [query])

  const { data, isLoading: loading, error: queryError } = useQuery({
    queryKey: ['projects', debouncedQuery, field],
    queryFn: async () => {
      if (USE_DUMMY_DATA) {
        return {
          projects: DUMMY_PROJECTS.map((p) => ({
            id: p.id,
            title: p.title,
            field: p.field,
            description: p.description,
            company_name: p.company,
            is_paid: p.isPaid,
            compensation_amount: p.compensation ?? null,
            currency: null,
            deadline: null,
            labels: p.labels,
          })),
        }
      }
      const params = new URLSearchParams()
      if (debouncedQuery.trim()) params.set('q', debouncedQuery.trim())
      if (field) params.set('field', field)
      const qs = params.toString()
      return api<{ projects: ApiProject[] }>(
        `/projects${qs ? `?${qs}` : ''}`,
      )
    },
    placeholderData: keepPreviousData,
  })

  const { data: participationData } = useQuery({
    queryKey: ['me-participations'],
    queryFn: () =>
      USE_DUMMY_DATA
        ? Promise.resolve({ participations: [] as Participation[] })
        : api<{ participations: Participation[] }>('/me/participations'),
  })

  const projects = data?.projects ?? []
  const currentlyWorking = (participationData?.participations ?? []).filter((p) =>
    CURRENTLY_WORKING_STATUSES.has(p.status),
  )
  const previewWorking = currentlyWorking.slice(0, 2)
  const error = queryError instanceof ApiError ? queryError.message : queryError ? 'Could not load projects.' : null

  const fields = useMemo(
    () => Array.from(new Set(projects.map((p) => p.field))).sort(),
    [projects],
  )

  return (
    <AppShell>
      <PageHeader
        title="Project catalogue"
        description="Filter real company briefs. Under 18s need parent approval before starting."
      />

      {error ? (
        <Alert variant="danger" title="Could not load" className="mt-6">
          {error}
        </Alert>
      ) : null}

      {currentlyWorking.length > 0 ? (
        <section className="mt-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-ink">Currently working on</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Projects you have started, with the deadline for each brief.
              </p>
            </div>
            <Button
              variant="tertiary"
              to="/student/my-projects"
              className="self-start !px-0 sm:self-auto"
            >
              View all my projects
            </Button>
          </div>
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {previewWorking.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/student/projects/${p.project_id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent-subtle/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-medium text-ink">{p.title}</p>
                    <p className="mt-0.5 break-words text-xs text-ink-muted">
                      {p.company_name}
                      {p.field ? ` · ${p.field}` : ''}
                      {p.deadline
                        ? ` · Due ${new Date(p.deadline).toLocaleDateString()}`
                        : ' · No deadline set'}
                    </p>
                    {formatSubmittedAt(p.submitted_at) ? (
                      <p className="mt-0.5 break-words text-xs text-ink-subtle">
                        {formatSubmittedAt(p.submitted_at)}
                      </p>
                    ) : null}
                  </div>
                  <Chip tone={p.status === 'awaiting_parent' ? 'waiting' : 'active'}>
                    {labelForStatus(p.status)}
                  </Chip>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_12rem]">
        <Input
          label="Search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Title, company, or keyword"
        />
        <Select
          label="Field"
          name="field"
          value={field}
          onChange={(e) => setField(e.target.value)}
          options={[
            { value: '', label: 'All fields' },
            ...fields.map((f) => ({ value: f, label: f })),
          ]}
        />
      </div>

      {loading ? (
        <ListSkeleton count={6} />
      ) : projects.length === 0 ? (
        <EmptyState
          className="mt-8"
          title="No projects match"
          description="Try another field or clear your search. Companies publish new briefs when approved."
          action={
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setQuery('')
                setField('')
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <ul className="mt-8 animate-page-in grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => {
            const labels = parseLabels(p.labels)
            return (
              <li key={p.id}>
                <Link
                  to={`/student/projects/${p.id}`}
                  className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-block rounded-md bg-accent-subtle px-2 py-0.5 text-xs font-semibold text-brand">
                      {p.field}
                    </span>
                    <Chip tone={p.is_paid ? 'success' : 'neutral'}>
                      {p.is_paid ? 'Paid' : 'Unpaid'}
                    </Chip>
                  </div>
                  <h2 className="mt-3 font-display text-base font-semibold leading-snug text-ink group-hover:text-brand sm:text-lg">
                    {p.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                    {p.description}
                  </p>
                  <div className="mt-auto flex flex-col gap-2 pt-4">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-subtle">
                      <span className="inline-flex items-center gap-1">
                        <BuildingsIcon className="h-3.5 w-3.5" aria-hidden />
                        {p.company_name}
                      </span>
                      {p.deadline ? (
                        <span className="inline-flex items-center gap-1">
                          <CalendarDotsIcon className="h-3.5 w-3.5" aria-hidden />
                          {new Date(p.deadline).toLocaleDateString()}
                        </span>
                      ) : null}
                      {p.is_paid && p.compensation_amount != null ? (
                        <span className="inline-flex items-center gap-1">
                          <CurrencyDollarIcon className="h-3.5 w-3.5" aria-hidden />
                          {p.currency ?? 'USD'} {p.compensation_amount}
                        </span>
                      ) : null}
                    </div>
                    {labels.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {labels.slice(0, 3).map((label) => (
                          <span key={label} className="rounded bg-paper px-1.5 py-0.5 text-[0.68rem] font-medium text-ink-muted">
                            {label}
                          </span>
                        ))}
                        {labels.length > 3 ? (
                          <span className="rounded bg-paper px-1.5 py-0.5 text-[0.68rem] text-ink-subtle">
                            +{labels.length - 3}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand opacity-0 transition-opacity group-hover:opacity-100">
                    View details <ArrowRightIcon className="h-3 w-3" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </AppShell>
  )
}
