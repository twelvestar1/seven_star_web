import { useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  CalendarDotsIcon,
  ClipboardTextIcon,
  FloppyDiskIcon,
  PencilSimpleIcon,
  TagIcon,
  UsersThreeIcon,
  XIcon,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { DateField } from '../../components/ui/DateField'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Switch } from '../../components/ui/Switch'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { DetailSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'
import {
  DEFAULT_PROJECT_CURRENCY,
  PROJECT_CURRENCIES,
} from '../../lib/currency'
import { isPastIsoDate, todayIsoDate } from '../../lib/dates'
import {
  PROJECT_TARGET_GRADES,
  projectTargetGradeLabel,
} from '../../data/schoolLevels'

type ProjectDetail = {
  id: string
  title: string
  field: string
  description: string
  deliverables: string
  deadline: string | null
  allow_late_submissions: boolean
  is_paid: boolean
  compensation_amount: string | number | null
  currency: string | null
  target_grade: string | null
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

function deadlineToInput(d: string | null): string {
  if (!d) return ''
  const date = new Date(d)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

export function CompanyProjectDetailPage() {
  const { projectId } = useParams()
  const qc = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editDeadline, setEditDeadline] = useState('')
  const [editDeadlineError, setEditDeadlineError] = useState<string | null>(null)
  const [editAllowLate, setEditAllowLate] = useState(false)
  const [editIsPaid, setEditIsPaid] = useState(false)
  const [editTargetGrade, setEditTargetGrade] = useState('')

  const { data: queryData, error, isLoading: loading } = useQuery({
    queryKey: ['company-project', projectId],
    queryFn: () =>
      api<{ project: ProjectDetail }>(`/company/projects/${projectId}`),
    enabled: Boolean(projectId),
  })

  const project = queryData?.project ?? null
  const errorMessage = error instanceof ApiError ? error.message : error ? 'Could not load project.' : null

  function startEditing() {
    if (!project) return
    setEditDeadline(deadlineToInput(project.deadline))
    setEditDeadlineError(null)
    setEditAllowLate(project.allow_late_submissions)
    setEditIsPaid(project.is_paid)
    setEditTargetGrade(project.target_grade ?? '')
    setEditing(true)
  }

  async function onSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!project) return
    const deadlineValue = editDeadline.trim()
    const deadlineChanged = deadlineValue !== (deadlineToInput(project.deadline) || '')
    if (deadlineChanged && deadlineValue && isPastIsoDate(deadlineValue)) {
      setEditDeadlineError('Choose today or a future date.')
      toast.error('Deadline cannot be in the past.')
      return
    }
    setSaving(true)
    const fd = new FormData(e.currentTarget)
    try {
      const body: Record<string, unknown> = {
        title: String(fd.get('title') ?? '').trim(),
        field: String(fd.get('field') ?? '').trim(),
        description: String(fd.get('description') ?? '').trim(),
        deliverables: String(fd.get('deliverables') ?? '').trim(),
        ...(deadlineChanged ? { deadline: deadlineValue || null } : {}),
        allowLateSubmissions: deadlineValue ? editAllowLate : false,
        isPaid: editIsPaid,
        compensationAmount: editIsPaid
          ? Number(fd.get('compensationAmount') ?? 0) || null
          : null,
        currency: DEFAULT_PROJECT_CURRENCY,
        labels: String(fd.get('labels') ?? '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        targetGrade: editTargetGrade || null,
        status: String(fd.get('status') ?? project.status),
      }
      const res = await api<{ project: ProjectDetail }>(
        `/company/projects/${project.id}`,
        { method: 'PATCH', body: JSON.stringify(body) },
      )
      qc.setQueryData(['company-project', projectId], res)
      void qc.invalidateQueries({ queryKey: ['company-projects-page'] })
      setEditing(false)
      toast.success('Project updated.')
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not save changes.'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const labels = project ? parseLabels(project.labels) : []

  return (
    <AppShell>
      {loading || !project ? (
        <>
          <PageHeader title="Project" description={errorMessage ?? ''} />
          {!errorMessage && <DetailSkeleton />}
        </>
      ) : editing ? (
        <div className="animate-page-in">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <XIcon className="h-4 w-4" /> Cancel editing
          </button>

          <form onSubmit={onSave} className="space-y-6">
            <div className="rounded-xl border border-brand/30 bg-surface p-6 md:p-8">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
                <PencilSimpleIcon className="h-5 w-5 text-brand" aria-hidden />
                Edit project
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Changes are saved immediately when you press Save.
              </p>

              <div className="mt-6 space-y-4">
                <Input
                  name="title"
                  label="Title"
                  defaultValue={project.title}
                  required
                />
                <Input
                  name="field"
                  label="Field / category"
                  defaultValue={project.field}
                  required
                />
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-ink">
                    Target class / year
                  </p>
                  <p className="text-xs text-ink-muted">
                    Optional. Helps match this brief after the career survey.
                  </p>
                  <select
                    className="min-h-11 w-full rounded-md border border-line bg-surface px-3 text-base text-ink"
                    value={editTargetGrade}
                    onChange={(e) => setEditTargetGrade(e.target.value)}
                  >
                    <option value="">Any level</option>
                    {PROJECT_TARGET_GRADES.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
                <Textarea
                  name="description"
                  label="Description"
                  defaultValue={project.description}
                  rows={5}
                  required
                />
                <Textarea
                  name="deliverables"
                  label="Deliverables"
                  defaultValue={project.deliverables}
                  rows={4}
                  required
                />
                <DateField
                  name="deadline"
                  label="Deadline"
                  tip="Students need a realistic window. Past dates are blocked."
                  description={`Earliest allowed: ${todayIsoDate()}. Leave blank if flexible.`}
                  value={editDeadline}
                  onChange={(e) => {
                    const v = e.target.value
                    setEditDeadline(v)
                    setEditDeadlineError(
                      v && isPastIsoDate(v)
                        ? 'Choose today or a future date.'
                        : null,
                    )
                  }}
                  error={editDeadlineError ?? undefined}
                  disallowPast
                />

                {editDeadline ? (
                  <div className="animate-[fadeSlide_0.3s_ease-out]">
                    <Switch
                      checked={editAllowLate}
                      onChange={setEditAllowLate}
                      label="Allow late submissions"
                      description="Students can still submit after the deadline passes."
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="rounded-xl border border-line bg-surface p-6 md:p-8">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                Compensation
              </h3>
              <div className="mt-4 space-y-4">
                <Switch
                  name="isPaid"
                  checked={editIsPaid}
                  onChange={setEditIsPaid}
                  label="Paid project"
                  description="You pay the student directly. 12 Star only tracks status — compensation is outside the platform."
                />
                {editIsPaid ? (
                  <div className="grid animate-[fadeSlide_0.3s_ease-out] gap-4 sm:grid-cols-2">
                    <Input
                      name="compensationAmount"
                      label="Amount"
                      type="number"
                      min={0}
                      step="0.01"
                      required={editIsPaid}
                      defaultValue={String(project.compensation_amount ?? '')}
                    />
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold text-ink">Currency</p>
                      <select
                        name="currency"
                        defaultValue={DEFAULT_PROJECT_CURRENCY}
                        className="min-h-11 w-full rounded-md border border-line bg-surface px-3 text-base text-ink"
                      >
                        {PROJECT_CURRENCIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="rounded-xl border border-line bg-surface p-6 md:p-8">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                Labels & status
              </h3>
              <div className="mt-4 space-y-4">
                <Input
                  name="labels"
                  label="Labels (comma-separated)"
                  defaultValue={labels.join(', ')}
                  helperText="e.g. marketing, design, frontend"
                />
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-ink">Status</p>
                  <select
                    name="status"
                    defaultValue={project.status}
                    className="min-h-11 w-full rounded-md border border-line bg-surface px-3 text-base text-ink"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={saving || Boolean(editDeadlineError)}>
                <FloppyDiskIcon className="h-4 w-4" aria-hidden />
                {saving ? 'Saving...' : 'Save changes'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditing(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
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
              {project.target_grade ? (
                <Chip tone="neutral">
                  {projectTargetGradeLabel(project.target_grade) ??
                    project.target_grade}
                </Chip>
              ) : null}
            </div>
            <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {project.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-muted">
              {project.deadline ? (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDotsIcon className="h-4 w-4 text-ink-subtle" aria-hidden />
                  Due {new Date(project.deadline).toLocaleDateString()}
                  {project.allow_late_submissions ? (
                    <span className="ml-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                      Late OK
                    </span>
                  ) : null}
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
              <Button variant="secondary" onClick={startEditing}>
                <PencilSimpleIcon className="h-4 w-4" aria-hidden />
                Edit project
              </Button>
            </div>
          </div>

          {errorMessage ? (
            <Alert variant="danger" title="Error" className="mt-6">
              {errorMessage}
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
