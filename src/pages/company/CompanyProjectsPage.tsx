import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { PlusIcon, XIcon } from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { DateField } from '../../components/ui/DateField'
import { EmptyState } from '../../components/ui/EmptyState'
import { FormField } from '../../components/ui/FormField'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import {
  DEFAULT_PROJECT_CURRENCY,
  PROJECT_CURRENCIES,
} from '../../lib/currency'
import { isPastIsoDate, todayIsoDate } from '../../lib/dates'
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
  const [projects, setProjects] = useState<ProjectRow[]>([])
  const [company, setCompany] = useState<CompanyInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [isPaid, setIsPaid] = useState(false)
  const [deadline, setDeadline] = useState('')
  const [deadlineError, setDeadlineError] = useState<string | null>(null)
  const [currency, setCurrency] = useState(DEFAULT_PROJECT_CURRENCY)

  const load = useCallback(async () => {
    setLoading(true)
    if (USE_DUMMY_DATA) {
      setCompany({
        company_name: 'Demo Company',
        verification_status: 'approved',
      })
      setProjects(
        DUMMY_COMPANY_PROJECTS.map((p) => ({
          id: p.id,
          title: p.title,
          field: '',
          status: p.status,
          is_paid: false,
          submissions_waiting: p.submissionsWaiting,
        })),
      )
      setLoading(false)
      return
    }
    try {
      const [c, p] = await Promise.all([
        api<{ company: CompanyInfo | null }>('/me/company'),
        api<{ projects: ProjectRow[] }>('/company/projects'),
      ])
      setCompany(c.company)
      setProjects(p.projects)
      setError(null)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not load projects.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const canPost = company?.verification_status === 'approved'
  const multiCurrency = PROJECT_CURRENCIES.length > 1

  function resetForm() {
    setIsPaid(false)
    setDeadline('')
    setDeadlineError(null)
    setCurrency(DEFAULT_PROJECT_CURRENCY)
  }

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
          isPaid,
          compensationAmount:
            isPaid && compensationRaw ? Number(compensationRaw) : undefined,
          currency: DEFAULT_PROJECT_CURRENCY,
          labels,
          publish: true,
        }),
      })
      toast.success('Project published.')
      form.reset()
      resetForm()
      setShowForm(false)
      await load()
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not create project.'
      toast.error(message)
      setError(message)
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
            variant={showForm ? 'secondary' : 'primary'}
            disabled={!canPost}
            onClick={() => {
              setShowForm((v) => !v)
              if (showForm) resetForm()
            }}
          >
            {showForm ? (
              <>
                <XIcon className="h-5 w-5" weight="bold" />
                Cancel
              </>
            ) : (
              <>
                <PlusIcon className="h-5 w-5" weight="bold" />
                New project
              </>
            )}
          </Button>
        }
      />

      {error ? (
        <Alert variant="danger" title="Something went wrong" className="mt-6">
          {error}
        </Alert>
      ) : null}

      {company && !canPost ? (
        <Alert variant="warning" title="Awaiting approval" className="mt-6">
          Your company must be verified by 12 Star before you can post projects.
          Current status: <strong>{company.verification_status}</strong>.
        </Alert>
      ) : null}

      {showForm && canPost ? (
        <form
          onSubmit={onCreate}
          className="mt-8 max-w-2xl animate-[fadeSlide_0.4s_ease-out] space-y-6 overflow-hidden rounded-xl border border-line bg-surface p-5 shadow-[0_12px_40px_-24px_rgba(33,20,58,0.35)] md:p-7"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              New brief
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
              Create a project
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Students browse published briefs. Be specific so the right people
              apply.
            </p>
          </div>

          <section className="space-y-4 border-t border-line pt-5">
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

            <div className="rounded-lg border border-line bg-paper/70 p-4 transition-colors">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-[var(--ss-brand)]"
                  checked={isPaid}
                  onChange={(e) => setIsPaid(e.target.checked)}
                />
                <span>
                  <span className="block text-sm font-semibold text-ink">
                    Paid project
                  </span>
                  <span className="mt-0.5 block text-sm text-ink-muted">
                    You pay the student directly. 12 Star only tracks status —
                    compensation is outside the platform.
                  </span>
                </span>
              </label>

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
                    tip={
                      multiCurrency
                        ? 'Choose the currency for this payout.'
                        : 'USD is the only currency enabled for now.'
                    }
                  >
                    {multiCurrency ? (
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
                    ) : (
                      <div className="flex min-h-11 items-center rounded-md border border-line bg-surface px-3">
                        <Chip tone="neutral">{DEFAULT_PROJECT_CURRENCY}</Chip>
                        <span className="ml-2 text-sm text-ink-muted">
                          Fixed for now
                        </span>
                      </div>
                    )}
                  </FormField>
                </div>
              ) : null}
            </div>
          </section>

          <div className="flex flex-wrap gap-3 border-t border-line pt-5">
            <Button type="submit" disabled={saving || Boolean(deadlineError)}>
              {saving ? 'Publishing…' : 'Publish project'}
            </Button>
            <Button
              type="button"
              variant="tertiary"
              onClick={() => {
                setShowForm(false)
                resetForm()
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      {loading ? (
        <p className="mt-8 text-ink-muted">Loading projects…</p>
      ) : projects.length === 0 && !showForm ? (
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
      ) : projects.length > 0 ? (
        <ul className={`space-y-4 ${showForm ? 'mt-10' : 'mt-8'}`}>
          {projects.map((p, i) => (
            <li
              key={p.id}
              className="animate-[fadeSlide_0.35s_ease-out]"
              style={{ animationDelay: `${Math.min(i, 6) * 40}ms` }}
            >
              <Card
                title={p.title}
                description={
                  p.submissions_waiting
                    ? `${p.submissions_waiting} submission waiting for review · ${p.field}`
                    : `${p.field || 'Project'} · No open submissions`
                }
                href={`/company/projects/${p.id}`}
                meta={
                  <Chip tone={p.status === 'published' ? 'success' : 'neutral'}>
                    {p.status === 'published' ? 'Published' : p.status}
                  </Chip>
                }
              />
            </li>
          ))}
        </ul>
      ) : null}
    </AppShell>
  )
}
