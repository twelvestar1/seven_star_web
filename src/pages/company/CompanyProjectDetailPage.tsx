import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'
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
        <PageHeader
          title="Project"
          description={error ?? 'Loading project details…'}
          actions={
            <Button variant="tertiary" to="/company/projects">
              ← Projects
            </Button>
          }
        />
      ) : (
        <>
          <PageHeader
            title={project.title}
            description={`${project.field}${
              project.deadline
                ? ` · due ${new Date(project.deadline).toLocaleDateString()}`
                : ''
            }`}
            actions={
              <div className="flex flex-wrap gap-2">
                <Button variant="tertiary" to="/company/projects">
                  ← Projects
                </Button>
                <Button
                  variant="secondary"
                  to={`/company/projects/${project.id}/submissions`}
                >
                  Submissions
                  {project.submissions_waiting
                    ? ` (${project.submissions_waiting})`
                    : ''}
                </Button>
              </div>
            }
          />

          {error ? (
            <Alert variant="danger" title="Error" className="mt-6">
              {error}
            </Alert>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-2">
            <Chip tone={project.status === 'published' ? 'success' : 'neutral'}>
              {project.status}
            </Chip>
            <Chip tone={project.is_paid ? 'success' : 'neutral'}>
              {project.is_paid
                ? `Paid ${project.currency ?? 'USD'} ${project.compensation_amount ?? ''}`.trim()
                : 'Unpaid'}
            </Chip>
            <Chip tone="neutral">
              {project.participants_count} participant
              {project.participants_count === 1 ? '' : 's'}
            </Chip>
            {project.submissions_waiting > 0 ? (
              <Chip tone="active">
                {project.submissions_waiting} awaiting review
              </Chip>
            ) : null}
          </div>

          <div className="mt-8 max-w-3xl space-y-6">
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-base text-ink-muted">
                {project.description}
              </p>
            </section>

            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                Deliverables
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-base text-ink-muted">
                {project.deliverables}
              </p>
            </section>

            {labels.length > 0 ? (
              <section>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                  Labels
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {labels.map((label) => (
                    <Chip key={label}>{label}</Chip>
                  ))}
                </div>
              </section>
            ) : null}

            <p className="text-sm text-ink-muted">
              Created {new Date(project.created_at).toLocaleString()}
            </p>
          </div>
        </>
      )}

      {!loading && error && !project ? (
        <Alert variant="danger" title="Could not load" className="mt-6">
          {error}
        </Alert>
      ) : null}
    </AppShell>
  )
}
