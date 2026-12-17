import { useCallback, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRightIcon, FileTextIcon, PlusIcon } from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { DateField } from '../../components/ui/DateField'
import { EmptyState } from '../../components/ui/EmptyState'
import { FormField } from '../../components/ui/FormField'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { SlideOver } from '../../components/ui/SlideOver'
import { Switch } from '../../components/ui/Switch'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { ListSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import {
  DEFAULT_PROJECT_CURRENCY,
  PROJECT_CURRENCIES,
} from '../../lib/currency'
import { isPastIsoDate, todayIsoDate } from '../../lib/dates'
import { PROJECT_TARGET_GRADES } from '../../data/schoolLevels'
import { DUMMY_COMPANY_PROJECTS } from '../../data/dummy'

type ProjectRow = {
  id: string
  title: string
  field: string
  status: string
  is_paid: boolean
  submissions_waiting?: number
}

type CompanyInfo = {
  verification_status: string
  company_name: string
}

export function CompanyProjectsPage() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [isPaid, setIsPaid] = useState(false)
  const [deadline, setDeadline] = useState('')
  const [deadlineError, setDeadlineError] = useState<string | null>(null)
  const [allowLateSubmissions, setAllowLateSubmissions] = useState(false)
  const [currency, setCurrency] = useState(DEFAULT_PROJECT_CURRENCY)
  const [targetGrade, setTargetGrade] = useState('')
  const [mutationError, setMutationError] = useState<string | null>(null)

  const { data: pageData, error, isLoading: loading } = useQuery({
    queryKey: ['company-projects-page'],
    queryFn: () => {
      if (USE_DUMMY_DATA) {
        return Promise.resolve({
          company: {
            company_name: 'Demo Company',
            verification_status: 'approved',
          } as CompanyInfo | null,
          projects: DUMMY_COMPANY_PROJECTS.map((p) => ({
            id: p.id,
            title: p.title,
            field: '',
            status: p.status,
            is_paid: false,
            submissions_waiting: p.submissionsWaiting,
          })) as ProjectRow[],
        })
      }
      return Promise.all([
        api<{ company: CompanyInfo | null }>('/me/company'),
        api<{ projects: ProjectRow[] }>('/company/projects'),
      ]).then(([c, p]) => ({ company: c.company, projects: p.projects }))
    },
  })

  const company = pageData?.company ?? null
  const projects = pageData?.projects ?? []
  const errorMessage = mutationError ?? (error instanceof ApiError ? error.message : error ? 'Could not load projects.' : null)
  const canPost = company?.verification_status === 'approved'
  const resetForm = useCallback(() => {
    setIsPaid(false)
    setDeadline('')
    setDeadlineError(null)
    setAllowLateSubmissions(false)
    setCurrency(DEFAULT_PROJECT_CURRENCY)
    setTargetGrade('')
  }, [])

  const closeForm = useCallback(() => {
    setShowForm(false)
    resetForm()
  }, [resetForm])

  async function onCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const labelsRaw = String(fd.get('labels') ?? '')
    const labels = labelsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const compensationRaw = String(fd.get('compensationAmount') ?? '').trim()
    const deadlineValue = deadline.trim()

    if (deadlineValue && isPastIsoDate(deadlineValue)) {
      setDeadlineError('Choose today or a future date.')
      toast.error('Deadline cannot be in the past.')
      return
    }

    setSaving(true)
    try {
      await api('/company/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: String(fd.get('title') ?? '').trim(),
          field: String(fd.get('field') ?? '').trim(),
          description: String(fd.get('description') ?? '').trim(),
          deliverables: String(fd.get('deliverables') ?? '').trim(),
          deadline: deadlineValue || undefined,
          allowLateSubmissions: deadline ? allowLateSubmissions : false,
          isPaid,
          compensationAmount:
            isPaid && compensationRaw ? Number(compensationRaw) : undefined,
          currency: DEFAULT_PROJECT_CURRENCY,
          labels,
          targetGrade: targetGrade || null,
          publish: true,
        }),
      })
      toast.success('Project published.')
      form.reset()
      resetForm()
      setShowForm(false)
      void qc.invalidateQueries({ queryKey: ['company-projects-page'] })
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not create project.'
      toast.error(message)
      setMutationError(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="Your projects"
        description="Post clearly labelled briefs — title, field, pay, deadline, deliverables."
        actions={
          <Button
            type="button"
            disabled={!canPost}
            onClick={() => setShowForm(true)}
          >
            <PlusIcon className="h-5 w-5" weight="bold" />
            New project
          </Button>
        }
      />

      {errorMessage ? (
        <Alert variant="danger" title="Something went wrong" className="mt-6">
          {errorMessage}
        </Alert>
      ) : null}

      {company && !canPost ? (
        <Alert variant="warning" title="Awaiting approval" className="mt-6">
          Your company must be verified by 12 Star before you can post projects.
          Current status: <strong>{company.verification_status}</strong>.
        </Alert>
      ) : null}

      <SlideOver
        open={showForm && canPost}
        onClose={closeForm}
        size="lg"
        eyebrow="New brief"
        title="Create a project"
        description="Students browse published briefs. Be specific so the right people apply."
        footer={
          <>
            <Button type="button" variant="secondary" onClick={closeForm}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="company-new-project-form"
              loading={saving}
              disabled={Boolean(deadlineError)}
            >
              Publish project
            </Button>
          </>
        }
      >
        <form
          id="company-new-project-form"
          onSubmit={onCreate}
          className="space-y-6"
        >
          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-ink">Basics</h3>
            <FormField
              label="Title"
              required
              tip="Keep it short and concrete — this is what students scan first."
              description="Shown in the catalogue and on the student dashboard."
            >
              <Input
                name="title"
                label="Title"
                hideLabel
                required
                placeholder="e.g. Junior UX research assistant"
              />
            </FormField>
            <FormField
              label="Field"
              required
              tip="Matches how students filter the catalogue (Design, Technology, Business…)."
            >
              <Input
                name="field"
                label="Field"
                hideLabel
                required
                placeholder="e.g. Design"
              />
            </FormField>
            <FormField
              label="Target class / year"
              tip="Optional. Helps match this brief to students after the career survey."
              description="US-equivalent bands across Nigeria, UK, and US/Canada."
            >
              <select
                className="min-h-11 w-full rounded-md border border-line bg-surface px-3 text-base text-ink"
                value={targetGrade}
                onChange={(e) => setTargetGrade(e.target.value)}
              >
                <option value="">Any level</option>
                {PROJECT_TARGET_GRADES.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </FormField>
          </section>

          <section className="space-y-4 border-t border-line pt-5">
            <h3 className="text-sm font-semibold text-ink">Brief</h3>
            <FormField
              label="Description"
              required
              tip="Context, goals, and who the work is for."
              description="Explain the problem and what success looks like."
            >
              <Textarea
                name="description"
                label="Description"
                hideLabel
                required
                rows={4}
              />
            </FormField>
            <FormField
              label="Deliverables"
              required
              tip="What the student must hand in (doc, link, prototype, etc.)."
              description="List concrete outputs so reviews stay fair."
            >
              <Textarea
                name="deliverables"
                label="Deliverables"
                hideLabel
                required
                rows={3}
              />
            </FormField>
            <FormField
              label="Labels"
              tip="Optional tags that help students discover this brief."
              description="Comma-separated, e.g. UX, research, portfolio"
            >
              <Input name="labels" label="Labels" hideLabel />
            </FormField>
          </section>

          <section className="space-y-4 border-t border-line pt-5">
            <h3 className="text-sm font-semibold text-ink">Timing & pay</h3>
            <DateField
              name="deadline"
              label="Deadline"
              tip="Students need a realistic window. Past dates are blocked."
              description={`Earliest allowed: ${todayIsoDate()}. Leave blank if flexible.`}
              value={deadline}
              onChange={(e) => {
                const v = e.target.value
                setDeadline(v)
                setDeadlineError(
                  v && isPastIsoDate(v)
                    ? 'Choose today or a future date.'
                    : null,
                )
              }}
              error={deadlineError ?? undefined}
              disallowPast
            />

            {deadline ? (
              <div className="animate-[fadeSlide_0.3s_ease-out]">
                <Switch
                  checked={allowLateSubmissions}
                  onChange={setAllowLateSubmissions}
                  label="Allow late submissions"
                  description="Students can still submit after the deadline passes."
                />
              </div>
            ) : null}

            <div className="rounded-lg border border-line bg-paper/70 p-4 transition-colors">
              <Switch
                checked={isPaid}
                onChange={setIsPaid}
                label="Paid project"
                description="You pay the student directly. 12 Star only tracks status — compensation is outside the platform."
              />

              {isPaid ? (
                <div className="mt-4 grid animate-[fadeSlide_0.3s_ease-out] gap-4 sm:grid-cols-[1fr_auto]">
                  <FormField
                    label="Amount"
                    required
                    tip="Enter the amount you will pay for accepted work."
                  >
                    <Input
                      name="compensationAmount"
                      label="Amount"
                      hideLabel
                      type="number"
                      min={0}
                      step="0.01"
                      required={isPaid}
                      placeholder="0.00"
                    />
                  </FormField>
                  <FormField
                    label="Currency"
                    tip="USD is the only currency enabled for now."
                  >
                    <select
                      className="min-h-11 w-full rounded-md border border-line bg-surface px-3 text-base text-ink"
                      value={currency}
                      onChange={(e) =>
                        setCurrency(
                          e.target.value as typeof DEFAULT_PROJECT_CURRENCY,
                        )
                      }
                    >
                      {PROJECT_CURRENCIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>
              ) : null}
            </div>
          </section>
        </form>
      </SlideOver>

      {loading ? (
        <ListSkeleton count={4} />
      ) : projects.length === 0 ? (
        <EmptyState
          className="mt-8"
          title="No projects yet"
          description={
            canPost
              ? 'Create your first brief for students to discover.'
              : 'Once your company is approved, you can post paid or unpaid briefs.'
          }
          action={
            canPost ? (
              <Button type="button" onClick={() => setShowForm(true)}>
                <PlusIcon className="h-5 w-5" weight="bold" />
                New project
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, i) => (
            <li
              key={p.id}
              className="animate-[fadeSlide_0.35s_ease-out]"
              style={{ animationDelay: `${Math.min(i, 6) * 40}ms` }}
            >
              <Link
                to={`/company/projects/${p.id}`}
                className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  {p.field ? (
                    <span className="inline-block rounded-md bg-accent-subtle px-2 py-0.5 text-xs font-semibold text-brand">
                      {p.field}
                    </span>
                  ) : <span />}
                  <Chip tone={p.status === 'published' ? 'success' : 'neutral'}>
                    {p.status === 'published' ? 'Published' : p.status}
                  </Chip>
                </div>
                <h2 className="mt-3 font-display text-base font-semibold leading-snug text-ink group-hover:text-brand sm:text-lg">
                  {p.title}
                </h2>
                {p.submissions_waiting ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-warning">
                    <FileTextIcon className="h-4 w-4" aria-hidden />
                    {p.submissions_waiting} submission{p.submissions_waiting > 1 ? 's' : ''} awaiting review
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-ink-muted">No open submissions</p>
                )}
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-brand opacity-0 transition-opacity group-hover:opacity-100">
                  Manage <ArrowRightIcon className="h-3 w-3" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}
