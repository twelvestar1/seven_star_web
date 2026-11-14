import { useCallback, useEffect, useMemo, useState } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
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
        <p className="mt-8 text-ink-muted">Loading projects…</p>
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
        <ul className="mt-8 space-y-4">
          {projects.map((p) => {
            const labels = parseLabels(p.labels)
            return (
              <li key={p.id}>
                <Card
                  title={p.title}
                  description={`${p.company_name} · ${p.field} · ${formatPay(p)}${
                    p.deadline
                      ? ` · due ${new Date(p.deadline).toLocaleDateString()}`
                      : ''
                  }`}
                  href={`/student/projects/${p.id}`}
                  meta={
                    <Chip tone={p.is_paid ? 'success' : 'neutral'}>
                      {p.is_paid ? 'Paid' : 'Unpaid'}
                    </Chip>
                  }
                >
                  {labels.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {labels.map((label) => (
                        <Chip key={label} tone="neutral">
                          {label}
                        </Chip>
                      ))}
                    </div>
                  ) : null}
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </AppShell>
  )
}
