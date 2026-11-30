import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRightIcon, BuildingsIcon, CalendarDotsIcon, CurrencyGbpIcon } from '@phosphor-icons/react'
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
import { DUMMY_PROJECTS } from '../../data/dummy'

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

function formatPay(p: {
  is_paid: boolean
  compensation_amount: string | number | null
  currency: string | null
}) {
  if (!p.is_paid) return 'Unpaid'
  if (p.compensation_amount == null) return 'Paid'
  return `Paid ${p.currency ?? ''} ${p.compensation_amount}`.trim()
}

export function ProjectsPage() {
  const [projects, setProjects] = useState<ApiProject[]>([])
  const [query, setQuery] = useState('')
  const [field, setField] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    if (USE_DUMMY_DATA) {
      setProjects(
        DUMMY_PROJECTS.map((p) => ({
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
      )
      setLoading(false)
      return
    }
    try {
      const params = new URLSearchParams()
      if (query.trim()) params.set('q', query.trim())
      if (field) params.set('field', field)
      const qs = params.toString()
      const res = await api<{ projects: ApiProject[] }>(
        `/projects${qs ? `?${qs}` : ''}`,
      )
      setProjects(res.projects)
      setError(null)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not load projects.',
      )
    } finally {
      setLoading(false)
    }
  }, [query, field])

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 200)
    return () => window.clearTimeout(t)
  }, [load])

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
                          <CurrencyGbpIcon className="h-3.5 w-3.5" aria-hidden />
                          {p.currency ?? ''} {p.compensation_amount}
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
