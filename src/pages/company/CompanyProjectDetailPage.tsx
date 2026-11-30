import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  ArrowLeftIcon,
  CalendarDotsIcon,
  ClipboardTextIcon,
  TagIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'
import { DetailSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'

type ProjectDetail = {
  id: string
  title: string
  field: string
  description: string
  deliverables: string
  deadline: string | null
  is_paid: boolean
  compensation_amount: string | number | null
  currency: string | null
  status: string
  created_at: string
  labels: string[] | string
  submissions_waiting: number
  participants_count: number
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

export function CompanyProjectDetailPage() {
  const { projectId } = useParams()
  const [project, setProject] = useState<ProjectDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!projectId) return
    setLoading(true)
    try {
      const res = await api<{ project: ProjectDetail }>(
        `/company/projects/${projectId}`,
      )
      setProject(res.project)
      setError(null)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not load project.',
      )
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    void load()
  }, [load])

  const labels = project ? parseLabels(project.labels) : []

  return (
    <AppShell>
      {loading || !project ? (
        <>
          <PageHeader title="Project" description={error ?? ''} />
          {!error && <DetailSkeleton />}
        </>
      ) : (
        <div className="animate-page-in">
          <Button variant="tertiary" to="/company/projects" className="!px-0 mb-4">
            <ArrowLeftIcon className="h-4 w-4" /> Back to projects
          </Button>

          {/* Hero header */}
          <div className="rounded-xl border border-line bg-surface p-6 md:p-8">
            <div className="flex flex-wrap items-start gap-2">
              <span className="rounded-md bg-accent-subtle px-2.5 py-1 text-xs font-semibold text-brand">
                {project.field}
              </span>
              <Chip tone={project.status === 'published' ? 'success' : 'neutral'}>
                {project.status}
              </Chip>
              <Chip tone={project.is_paid ? 'success' : 'neutral'}>
                {project.is_paid
                  ? `Paid ${project.currency ?? 'USD'} ${project.compensation_amount ?? ''}`.trim()
                  : 'Unpaid'}
              </Chip>
            </div>
            <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {project.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-muted">
              {project.deadline ? (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDotsIcon className="h-4 w-4 text-ink-subtle" aria-hidden />
                  Due {new Date(project.deadline).toLocaleDateString()}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <UsersThreeIcon className="h-4 w-4 text-ink-subtle" aria-hidden />
                {project.participants_count} participant{project.participants_count === 1 ? '' : 's'}
              </span>
              {project.submissions_waiting > 0 ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-warning">
                  {project.submissions_waiting} awaiting review
                </span>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
              <Button to={`/company/projects/${project.id}/submissions`}>
                View submissions
                {project.submissions_waiting ? ` (${project.submissions_waiting})` : ''}
              </Button>
            </div>
          </div>

          {error ? (
            <Alert variant="danger" title="Error" className="mt-6">
              {error}
            </Alert>
          ) : null}

          {/* Content grid */}
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="space-y-6 md:col-span-2">
              <section className="rounded-xl border border-line bg-surface p-5 md:p-6">
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                  <ClipboardTextIcon className="h-4 w-4" aria-hidden />
                  Description
                </h2>
                <p className="mt-3 whitespace-pre-wrap text-base leading-relaxed text-ink-muted">
                  {project.description}
                </p>
              </section>

              <section className="rounded-xl border border-line bg-surface p-5 md:p-6">
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                  <ClipboardTextIcon className="h-4 w-4" aria-hidden />
                  Deliverables
                </h2>
                <p className="mt-3 whitespace-pre-wrap text-base leading-relaxed text-ink-muted">
                  {project.deliverables}
                </p>
              </section>
            </div>

            <aside className="space-y-6">
              {labels.length > 0 ? (
                <div className="rounded-xl border border-line bg-surface p-5">
                  <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                    <TagIcon className="h-4 w-4" aria-hidden />
                    Labels
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {labels.map((label) => (
                      <Chip key={label}>{label}</Chip>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="rounded-xl border border-line bg-surface p-5">
                <p className="text-sm text-ink-muted">
                  Created {new Date(project.created_at).toLocaleString()}
                </p>
              </div>
            </aside>
          </div>
        </div>
      )}
    </AppShell>
  )
}
