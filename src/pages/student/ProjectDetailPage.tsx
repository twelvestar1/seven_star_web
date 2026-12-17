import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  BuildingsIcon,
  CalendarDotsIcon,
  ClipboardTextIcon,
  CurrencyDollarIcon,
  TagIcon,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'
import { toast } from '../../components/ui/Toast'
import { DetailSkeleton } from '../../components/ui/PageSkeletons'
import { ReadMore } from '../../components/ui/ReadMore'
import { SubmissionFileList } from '../../components/files/SubmissionFilePreview'
import { ApiError, api } from '../../lib/api'
import type { SubmissionFile } from '../../lib/submissionFiles'
import { USE_DUMMY_DATA } from '../../lib/config'
import { formatSubmittedAt } from '../../lib/dates'
import { getDummyProject } from '../../data/dummy'
import { projectTargetGradeShortLabel } from '../../data/schoolLevels'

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
  target_grade?: string | null
  labels: string[] | string
  status: string
}

type Participation = {
  id: string
  project_id: string
  status: string
  parent_approval_status: string
  submission_id?: string | null
  submitted_at?: string | null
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

type SavedSubmission = {
  id: string
  text: string | null
  link: string | null
  files: SubmissionFile[]
  submittedAt?: string | null
}

type ProjectDetailData = { project: Project; participation: Participation | null }

export function ProjectDetailPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [starting, setStarting] = useState(false)
  const [submittedAt, setSubmittedAt] = useState<string | null>(null)
  const [savedSubmission, setSavedSubmission] = useState<SavedSubmission | null>(
    null,
  )

  const { data, error, isLoading: loading } = useQuery({
    queryKey: ['project-detail', projectId],
    queryFn: async (): Promise<ProjectDetailData> => {
      if (USE_DUMMY_DATA) {
        const d = getDummyProject(projectId!)
        return {
          project: {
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
          },
          participation: null,
        }
      }
      const [proj, parts] = await Promise.all([
        api<{ project: Project }>(`/projects/${projectId}`),
        api<{ participations: Participation[] }>('/me/participations').catch(
          () => ({ participations: [] as Participation[] }),
        ),
      ])
      return {
        project: proj.project,
        participation: parts.participations.find((p) => p.project_id === projectId) ?? null,
      }
    },
    enabled: Boolean(projectId),
  })

  const project = data?.project ?? null
  const participation = data?.participation ?? null
  const errorMessage = error instanceof ApiError ? error.message : error ? 'Could not load project.' : null

  useEffect(() => {
    if (!participation) {
      setSubmittedAt(null)
      setSavedSubmission(null)
      return
    }
    const hasSubmission =
      Boolean(participation.submission_id) ||
      ['submitted', 'reviewed', 'completed'].includes(participation.status)
    if (!hasSubmission) {
      setSubmittedAt(participation.submitted_at ?? null)
      setSavedSubmission(null)
      return
    }
    if (participation.submitted_at) {
      setSubmittedAt(participation.submitted_at)
    }
    let cancelled = false
    void api<{ submission: SavedSubmission | null }>(
      `/participations/${participation.id}/submission`,
    )
      .then((res) => {
        if (cancelled) return
        setSavedSubmission(res.submission)
        setSubmittedAt(
          res.submission?.submittedAt ?? participation.submitted_at ?? null,
        )
      })
      .catch(() => {
        if (!cancelled) {
          setSavedSubmission(null)
          setSubmittedAt(participation.submitted_at ?? null)
        }
      })
    return () => {
      cancelled = true
    }
  }, [participation])

  async function startProject() {
    if (!projectId) return
    setStarting(true)
    try {
      if (USE_DUMMY_DATA) {
        qc.setQueryData<ProjectDetailData>(['project-detail', projectId], (prev) =>
          prev ? { ...prev, participation: { id: 'demo', project_id: projectId, status: 'awaiting_parent', parent_approval_status: 'pending' } } : prev,
        )
        toast.info('Request sent (demo).')
        return
      }
      const res = await api<{ participation: Participation }>(
        `/projects/${projectId}/start`,
        { method: 'POST' },
      )
      qc.setQueryData<ProjectDetailData>(['project-detail', projectId], (prev) =>
        prev ? { ...prev, participation: res.participation } : prev,
      )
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
        <>
          <PageHeader title="Project" description={errorMessage ?? ''} />
          {!errorMessage && <DetailSkeleton />}
        </>
      ) : (
        <div className="animate-page-in">
          <Button variant="tertiary" to="/student/projects" className="!px-0 mb-4">
            <ArrowLeftIcon className="h-4 w-4" /> Back to catalogue
          </Button>

          {/* Hero header */}
          <div className="rounded-xl border border-line bg-surface p-6 md:p-8">
            <div className="flex flex-wrap items-start gap-3">
              <span className="rounded-md bg-accent-subtle px-2.5 py-1 text-xs font-semibold text-brand">
                {project.field}
              </span>
              <Chip tone={project.is_paid ? 'success' : 'neutral'}>
                {project.is_paid
                  ? `Paid ${project.currency ?? 'USD'} ${project.compensation_amount ?? ''}`.trim()
                  : 'Unpaid'}
              </Chip>
              {project.target_grade ? (
                <Chip tone="neutral">
                  Best for{' '}
                  {projectTargetGradeShortLabel(project.target_grade) ??
                    project.target_grade}
                </Chip>
              ) : null}
            </div>
            <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {project.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <BuildingsIcon className="h-4 w-4 text-ink-subtle" aria-hidden />
                {project.company_name}
              </span>
              {project.deadline ? (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDotsIcon className="h-4 w-4 text-ink-subtle" aria-hidden />
                  Due {new Date(project.deadline).toLocaleDateString()}
                </span>
              ) : null}
              {project.is_paid && project.compensation_amount != null ? (
                <span className="inline-flex items-center gap-1.5">
                  <CurrencyDollarIcon className="h-4 w-4 text-ink-subtle" aria-hidden />
                  {project.currency ?? 'USD'} {project.compensation_amount}
                </span>
              ) : null}
            </div>

            {/* Action bar */}
            <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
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
                  variant={participation ? 'primary' : 'secondary'}
                  onClick={() =>
                    navigate(
                      `/student/projects/${project.id}/submit`,
                      { state: { participationId: participation!.id } },
                    )
                  }
                >
                  {participation?.status === 'submitted' ||
                  participation?.status === 'reviewed'
                    ? 'View / update submission'
                    : 'Submit work'}
                </Button>
              ) : null}
            </div>
          </div>

          {errorMessage ? (
            <Alert variant="danger" title="Error" className="mt-6">
              {errorMessage}
            </Alert>
          ) : null}

          {awaitingParent ? (
            <Alert variant="warning" title="Awaiting parent approval" className="mt-6">
              Your request was recorded. Waiting for your parent to approve
              this project.
            </Alert>
          ) : null}

          {participation && !awaitingParent ? (
            <Alert variant="success" title="You're on this project" className="mt-6">
              <p className="break-words">
                Status: {participation.status.replace(/_/g, ' ')}.
              </p>
              {formatSubmittedAt(submittedAt) ? (
                <p className="mt-1 break-words font-medium text-ink">
                  {formatSubmittedAt(submittedAt)}
                </p>
              ) : null}
            </Alert>
          ) : null}

          {savedSubmission ? (
            <section className="mt-6 rounded-xl border border-line bg-surface p-5 md:p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                Your submission
              </h2>
              {savedSubmission.text ? (
                <div className="mt-3">
                  <h3 className="text-sm font-semibold text-ink">
                    What you completed
                  </h3>
                  <p className="mt-1 whitespace-pre-wrap break-words text-base leading-relaxed text-ink">
                    {savedSubmission.text}
                  </p>
                </div>
              ) : null}
              {savedSubmission.link ? (
                <p className="mt-3 break-all text-sm">
                  <a
                    href={savedSubmission.link}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-brand hover:underline"
                  >
                    {savedSubmission.link}
                  </a>
                </p>
              ) : null}
              {savedSubmission.files?.length ? (
                <div className="mt-4 space-y-2">
                  <h3 className="text-sm font-semibold text-ink">Attached files</h3>
                  <SubmissionFileList files={savedSubmission.files} />
                </div>
              ) : null}
            </section>
          ) : null}

          {/* Content grid */}
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="space-y-6 md:col-span-2">
              <section className="rounded-xl border border-line bg-surface p-5 md:p-6">
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                  <ClipboardTextIcon className="h-4 w-4" aria-hidden />
                  About this project
                </h2>
                <ReadMore lines={6} className="mt-3 text-base leading-relaxed text-ink-muted">
                  {project.description}
                </ReadMore>
              </section>

              <section className="rounded-xl border border-line bg-surface p-5 md:p-6">
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                  <ClipboardTextIcon className="h-4 w-4" aria-hidden />
                  Deliverables
                </h2>
                <ReadMore lines={6} className="mt-3 text-base leading-relaxed text-ink-muted">
                  {project.deliverables}
                </ReadMore>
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

              <div className="rounded-xl border border-info/30 bg-info-subtle/50 p-5">
                <h3 className="text-sm font-semibold text-info">Under 18?</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  A parent must approve this project before you can submit work.
                  We will email them with the full brief.
                </p>
              </div>
            </aside>
          </div>
        </div>
      )}
    </AppShell>
  )
}
