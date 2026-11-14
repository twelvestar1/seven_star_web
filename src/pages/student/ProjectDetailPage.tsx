import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { getDummyProject } from '../../data/dummy'

type Project = {
  id: string
  title: string
  field: string
  description: string
  deliverables: string
  company_name: string
  is_paid: boolean
  compensation_amount: string | number | null
  currency: string | null
  deadline: string | null
  labels: string[] | string
  status: string
}

type Participation = {
  id: string
  project_id: string
  status: string
  parent_approval_status: string
  submission_id?: string | null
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

export function ProjectDetailPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState<Project | null>(null)
  const [participation, setParticipation] = useState<Participation | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(false)

  const load = useCallback(async () => {
    if (!projectId) return
    setLoading(true)
    if (USE_DUMMY_DATA) {
      const d = getDummyProject(projectId)
      setProject({
        id: d.id,
        title: d.title,
        field: d.field,
        description: d.description,
        deliverables: d.deliverables,
        company_name: d.company,
        is_paid: d.isPaid,
        compensation_amount: d.compensation ?? null,
        currency: null,
        deadline: null,
        labels: d.labels,
        status: 'published',
      })
      setLoading(false)
      return
    }
    try {
      const [proj, parts] = await Promise.all([
        api<{ project: Project }>(`/projects/${projectId}`),
        api<{ participations: Participation[] }>('/me/participations').catch(
          () => ({ participations: [] as Participation[] }),
        ),
      ])
      setProject(proj.project)
      setParticipation(
        parts.participations.find((p) => p.project_id === projectId) ?? null,
      )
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

  async function startProject() {
    if (!projectId) return
    setStarting(true)
    try {
      if (USE_DUMMY_DATA) {
        setParticipation({
          id: 'demo',
          project_id: projectId,
          status: 'awaiting_parent',
          parent_approval_status: 'pending',
        })
        toast.info('Request sent (demo).')
        return
      }
      const res = await api<{ participation: Participation }>(
        `/projects/${projectId}/start`,
        { method: 'POST' },
      )
      setParticipation(res.participation)
      if (res.participation.status === 'awaiting_parent') {
        toast.info('Waiting for parent approval.')
      } else {
        toast.success('Project started. You can submit when ready.')
      }
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not start project.',
      )
    } finally {
      setStarting(false)
    }
  }

  const labels = project ? parseLabels(project.labels) : []
  const canSubmit =
    participation &&
    ['approved', 'in_progress', 'submitted', 'reviewed'].includes(
      participation.status,
    )
  const awaitingParent = participation?.status === 'awaiting_parent'

  return (
    <AppShell>
      {loading || !project ? (
        <PageHeader
          title="Project"
          description={error ?? 'Loading project details…'}
        />
      ) : (
        <>
          <PageHeader
            title={project.title}
            description={`${project.company_name} · ${project.field}${
              project.deadline
                ? ` · due ${new Date(project.deadline).toLocaleDateString()}`
                : ''
            }`}
            actions={
              <Chip tone={project.is_paid ? 'success' : 'neutral'}>
                {project.is_paid
                  ? `Paid ${project.currency ?? ''} ${project.compensation_amount ?? ''}`.trim()
                  : 'Unpaid'}
              </Chip>
            }
          />

          {error ? (
            <Alert variant="danger" title="Error" className="mt-6">
              {error}
            </Alert>
          ) : null}

          <div className="mt-8 max-w-3xl space-y-6">
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                About this project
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
              <div className="flex flex-wrap gap-2">
                {labels.map((label) => (
                  <Chip key={label}>{label}</Chip>
                ))}
              </div>
            ) : null}

            <Alert variant="info" title="Under 18?">
              A parent must approve this project before you can submit work. We
              will email them with the full brief — Approve and Decline are
              equally clear.
            </Alert>

            {awaitingParent ? (
              <Alert variant="warning" title="Awaiting parent approval">
                Your request was recorded. Waiting for your parent to approve
                this project.
              </Alert>
            ) : null}

            {participation && !awaitingParent ? (
              <Alert variant="success" title="You’re on this project">
                Status: {participation.status.replace(/_/g, ' ')}.
              </Alert>
            ) : null}

            <div className="flex flex-wrap gap-3">
              {!participation ? (
                <Button
                  type="button"
                  disabled={starting}
                  onClick={() => void startProject()}
                >
                  {starting ? 'Starting…' : 'Start project'}
                </Button>
              ) : null}
              {canSubmit ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    navigate(
                      `/student/projects/${project.id}/submit`,
                      {
                        state: { participationId: participation!.id },
                      },
                    )
                  }
                >
                  {participation?.status === 'submitted' ||
                  participation?.status === 'reviewed'
                    ? 'View / update submission'
                    : 'Submit work'}
                </Button>
              ) : null}
              <Button variant="tertiary" to="/student/projects">
                Back to catalogue
              </Button>
            </div>
          </div>
        </>
      )}
    </AppShell>
  )
}
