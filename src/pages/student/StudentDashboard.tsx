import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { SpotlightRail } from '../../components/landing/PartnerRail'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { DashboardSkeleton } from '../../components/ui/PageSkeletons'
import { PageHeader } from '../../components/ui/PageHeader'
import { Spinner } from '../../components/ui/Spinner'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import {
  DUMMY_PARTICIPATIONS,
  DUMMY_PROJECTS,
  DUMMY_SUGGESTIONS,
} from '../../data/dummy'
import { useAuth } from '../../lib/auth'
import { formatSubmittedAt } from '../../lib/dates'
import { useSpotlights } from '../../hooks/useSpotlights'
import { PremiumBadge } from '../../components/ui/PremiumBadge'

type Spotlight = {
  id: string
  title: string
  description: string
  imageUrl: string
  linkUrl: string | null
}

type Dashboard = {
  role: 'student'
  displayName?: string | null
  parent?: {
    linked: boolean
    pendingInvites: number
    awaitingParentProjects: number
  }
  stats: {
    activeProjects: number
    awaitingParent: number
    needsAction: number
    pendingInvites: number
    linkedGuardians: number
  }
  spotlights?: Spotlight[]
  resources?: Array<{
    id: string
    title: string
    type: string
    access: string
    category: string
    coverUrl?: string | null
    description?: string
  }>
  suggestedProjects?: Array<{
    id: string
    title: string
    field: string
    companyName: string
  }>
  earnings?: {
    totalEarned: number
    totalPending: number
    awaitingConfirmation: number
  }
  participations: Array<{
    id: string
    status: string
    payment_status: string | null
    project_id: string
    title: string
    field: string
    is_paid: boolean
    compensation_amount: number | null
    currency: string | null
    company_name: string
    deadline: string | null
    updated_at: string
    submitted_at?: string | null
  }>
  career: {
    is_public: boolean
    public_slug: string | null
    headline: string | null
  } | null
}

function toneForStatus(
  status: string,
): 'waiting' | 'active' | 'success' | 'neutral' {
  switch (status) {
    case 'awaiting_parent':
      return 'waiting'
    case 'in_progress':
    case 'approved':
    case 'submitted':
      return 'active'
    case 'reviewed':
    case 'completed':
      return 'success'
    default:
      return 'neutral'
  }
}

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
    case 'reviewed':
      return 'Reviewed'
    case 'completed':
      return 'Completed'
    default:
      return status.replace(/_/g, ' ')
  }
}


function currencySymbol(cur: string | null) {
  if (cur === 'EUR') return '€'
  if (cur === 'GBP') return '£'
  return '$'
}

function paymentLabel(ps: string | null): string {
  switch (ps) {
    case 'pending': return 'Payment pending'
    case 'marked_paid': return 'Confirm payment'
    case 'confirmed': return 'Paid'
    default: return ''
  }
}

function paymentTone(ps: string | null): 'waiting' | 'active' | 'success' | 'neutral' {
  switch (ps) {
    case 'pending': return 'waiting'
    case 'marked_paid': return 'active'
    case 'confirmed': return 'success'
    default: return 'neutral'
  }
}

const CURRENTLY_WORKING_STATUSES = new Set([
  'requested',
  'awaiting_parent',
  'approved',
  'in_progress',
  'submitted',
])

function formatDeadline(deadline: string | null | undefined): string | null {
  if (!deadline) return null
  const date = new Date(deadline)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString()
}

export function StudentDashboard() {
  const { user } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState<string | null>(null)
  const qc = useQueryClient()

  const DUMMY_DASHBOARD: Dashboard = {
    role: 'student',
    displayName: 'Alex',
    parent: { linked: true, pendingInvites: 0, awaitingParentProjects: 0 },
    stats: {
      activeProjects: DUMMY_PARTICIPATIONS.filter((p) =>
        ['in_progress', 'submitted'].includes(p.status),
      ).length,
      awaitingParent: DUMMY_PARTICIPATIONS.filter(
        (p) => p.status === 'awaiting_parent',
      ).length,
      needsAction: DUMMY_PARTICIPATIONS.length,
      pendingInvites: 0,
      linkedGuardians: 1,
    },
    spotlights: [
      {
        id: 's1',
        title: 'Design thinking starter book',
        description:
          'A short, practical read for students exploring creative careers.',
        imageUrl:
          'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=640&q=80',
        linkUrl: 'https://example.com/book',
      },
    ],
    resources: [],
    suggestedProjects: DUMMY_PROJECTS.slice(0, 3).map((p) => ({
      id: p.id,
      title: p.title,
      field: p.field,
      companyName: p.company,
    })),
    participations: DUMMY_PARTICIPATIONS.map((p) => ({
      id: p.id,
      status: p.status,
      payment_status: null,
      project_id: p.projectId,
      title: p.title,
      field: '',
      is_paid: false,
      compensation_amount: null,
      currency: null,
      company_name: p.company,
      deadline: null,
      updated_at: '',
    })),
    career: null,
  }

  const { data, isLoading: loading } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: () =>
      USE_DUMMY_DATA
        ? Promise.resolve(DUMMY_DASHBOARD)
        : api<Dashboard>('/me/dashboard'),
  })

  const confirmPayment = useCallback(async (participationId: string) => {
    setConfirming(participationId)
    try {
      await api(`/participations/${participationId}/confirm-payment`, { method: 'POST' })
      void qc.invalidateQueries({ queryKey: ['student-dashboard'] })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not confirm payment.')
    } finally {
      setConfirming(null)
    }
  }, [qc])

  const nextUp = data?.participations[0]
  const earnings = data?.earnings
  const hasProjects = Boolean(data?.participations.length)
  const currentlyWorking =
    data?.participations.filter((p) => CURRENTLY_WORKING_STATUSES.has(p.status)) ??
    []
  const previewWorking = currentlyWorking.slice(0, 2)
  const suggestions = USE_DUMMY_DATA ? DUMMY_SUGGESTIONS : []
  const greetName = data?.displayName?.trim() || user?.username || null
  const parent = data?.parent
  const showParentNudge =
    parent &&
    (!parent.linked ||
      parent.pendingInvites > 0 ||
      parent.awaitingParentProjects > 0)
  const publicSpotlights = useSpotlights()
  const spotlights = (data?.spotlights?.length ? data.spotlights : publicSpotlights)
  const resources = data?.resources ?? []
  const suggested = data?.suggestedProjects ?? []

  return (
    <AppShell>
      <PageHeader
        className="md:items-center"
        title={
          <span className="inline-flex items-center gap-2">
            Hi{greetName ? `, ${greetName}` : ''}
            {user?.isPremium ? <PremiumBadge size="md" /> : null}
          </span>
        }
        description="Discover projects, useful picks, and what's next for your career story."
        actions={
          hasProjects ? (
            <Button to="/student/projects" variant="secondary">
              All projects
            </Button>
          ) : (
            <Button to="/student/projects">Find a project</Button>
          )
        }
      />

      {error ? (
        <Alert variant="danger" title="Could not load" className="mt-6">
          {error}
        </Alert>
      ) : null}

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="mt-6 space-y-10 animate-page-in">
          {showParentNudge ? (
            <Alert
              variant={
                parent?.awaitingParentProjects ? 'warning' : 'info'
              }
              title={
                parent?.awaitingParentProjects
                  ? 'Waiting on your guardian'
                  : parent?.linked
                    ? 'Invite pending'
                    : 'Link a parent or guardian'
              }
            >
              {parent?.awaitingParentProjects ? (
                <>
                  {parent.awaitingParentProjects} project
                  {parent.awaitingParentProjects === 1 ? '' : 's'} need approval.{' '}
                  <Link
                    to="/student/invite-parent"
                    className="font-semibold text-brand hover:underline"
                  >
                    Check guardian status
                  </Link>
                </>
              ) : parent?.pendingInvites ? (
                <>
                  You have {parent.pendingInvites} pending invite
                  {parent.pendingInvites === 1 ? '' : 's'}.{' '}
                  <Link
                    to="/student/invite-parent"
                    className="font-semibold text-brand hover:underline"
                  >
                    Manage invites
                  </Link>
                </>
              ) : (
                <>
                  Under-18 project starts need a linked guardian.{' '}
                  <Link
                    to="/student/invite-parent"
                    className="font-semibold text-brand hover:underline"
                  >
                    Invite them
                  </Link>
                </>
              )}
            </Alert>
          ) : null}

          {earnings && (earnings.totalEarned > 0 || earnings.totalPending > 0) ? (
            <section className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-surface p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Received</p>
                <p className="mt-1 text-2xl font-bold text-green-600">${earnings.totalEarned.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-line bg-surface p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Pending</p>
                <p className="mt-1 text-2xl font-bold text-amber-600">${earnings.totalPending.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-line bg-surface p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">To confirm</p>
                <p className="mt-1 text-2xl font-bold text-ink">{earnings.awaitingConfirmation}</p>
                {earnings.awaitingConfirmation > 0 ? (
                  <p className="mt-1 text-xs text-brand font-medium">Action needed</p>
                ) : null}
              </div>
            </section>
          ) : null}

          {spotlights.length > 0 ? (
            <SpotlightRail
              items={spotlights.map((s) => ({ ...s, linkUrl: s.linkUrl ?? null }))}
              header={
                <h2 className="text-lg font-semibold text-ink">
                  12 STAR Learning Spotlights
                </h2>
              }
            />
          ) : null}

          {currentlyWorking.length > 0 ? (
            <section>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                <h2 className="text-lg font-semibold text-ink">
                  Currently working on
                </h2>
                <Button
                  variant="tertiary"
                  to="/student/my-projects"
                  className="self-start !px-0 sm:self-auto"
                >
                  View all my projects
                </Button>
              </div>
              <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
                {previewWorking.map((p) => {
                  const due = formatDeadline(p.deadline)
                  return (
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
                            {due ? ` · Due ${due}` : ' · No deadline set'}
                          </p>
                          {formatSubmittedAt(p.submitted_at) ? (
                            <p className="mt-0.5 break-words text-xs text-ink-subtle">
                              {formatSubmittedAt(p.submitted_at)}
                            </p>
                          ) : null}
                        </div>
                        <Chip tone={toneForStatus(p.status)}>
                          {labelForStatus(p.status)}
                        </Chip>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          ) : null}

          {nextUp ? (
            <section className="overflow-hidden rounded-xl border border-line bg-linear-to-br from-accent-subtle/80 via-surface to-surface p-5 md:p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                Next up
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold text-ink md:text-2xl">
                {nextUp.title}
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                {nextUp.company_name}
                {nextUp.field ? ` · ${nextUp.field}` : ''}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Chip tone={toneForStatus(nextUp.status)}>
                  {labelForStatus(nextUp.status)}
                </Chip>
                <Button to={`/student/projects/${nextUp.project_id}`}>
                  Continue
                </Button>
              </div>
            </section>
          ) : (
            <section className="rounded-xl border border-dashed border-line bg-surface/60 p-5 md:p-6">
              <h2 className="font-display text-xl font-semibold text-ink">
                Ready when you are
              </h2>
              <p className="mt-1 max-w-lg text-sm text-ink-muted">
                Take the career survey for matched ideas, or jump straight into
                the project catalogue.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button to="/student/projects">Find a project</Button>
                <Button to="/survey" variant="secondary">
                  Take the survey
                </Button>
              </div>
            </section>
          )}

          {(suggested.length > 0 || suggestions.length > 0) && (
            <section>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-semibold text-ink">
                  Projects to explore
                </h2>
                <Button
                  variant="tertiary"
                  to="/student/projects"
                  className="!px-0"
                >
                  View catalogue
                </Button>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {suggested.length > 0
                  ? suggested.map((p) => (
                      <li key={p.id}>
                        <Link
                          to={`/student/projects/${p.id}`}
                          className="block rounded-xl border border-line bg-surface px-4 py-3 transition hover:border-brand/40 hover:bg-accent-subtle/40"
                        >
                          <p className="font-medium text-ink">{p.title}</p>
                          <p className="mt-0.5 text-sm text-ink-muted">
                            {p.companyName}
                            {p.field ? ` · ${p.field}` : ''}
                          </p>
                        </Link>
                      </li>
                    ))
                  : suggestions.map((s) => (
                      <li key={s.projectId}>
                        <Link
                          to={`/student/projects/${s.projectId}`}
                          className="block rounded-xl border border-line bg-surface px-4 py-3 transition hover:border-brand/40 hover:bg-accent-subtle/40"
                        >
                          <p className="font-medium text-ink">{s.title}</p>
                          <p className="mt-0.5 text-sm text-ink-muted">
                            {s.reason}
                          </p>
                        </Link>
                      </li>
                    ))}
              </ul>
            </section>
          )}

          <section className="rounded-xl border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-ink">
                  Career survey
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  A few questions unlock project matches tailored to your
                  interests and school year.
                </p>
              </div>
              <Button to="/survey" variant="secondary">
                {hasProjects ? 'Retake survey' : 'Start survey'}
              </Button>
            </div>
          </section>

          {resources.length > 0 ? (
            <section>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-semibold text-ink">
                  Fresh resources
                </h2>
                <Button variant="tertiary" to="/resources" className="!px-0">
                  Open library
                </Button>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {resources.map((r) => (
                  <li key={r.id}>
                    <Link
                      to={`/resources/${r.id}`}
                      className="flex gap-3 overflow-hidden rounded-xl border border-line bg-surface transition hover:border-brand/35"
                    >
                      {r.coverUrl ? (
                        <img
                          src={r.coverUrl}
                          alt=""
                          className="h-24 w-28 shrink-0 object-cover"
                        />
                      ) : (
                        <div className="flex h-24 w-28 shrink-0 items-center justify-center bg-accent-subtle text-sm font-semibold text-brand">
                          {r.access === 'premium' ? 'Premium' : 'Free'}
                        </div>
                      )}
                      <div className="min-w-0 py-3 pr-3">
                        <p className="truncate font-medium text-ink">
                          {r.title}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {r.category} · {r.type}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {hasProjects ? (
            <section>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-semibold text-ink">Your projects</h2>
                <Button
                  variant="tertiary"
                  to="/student/my-projects"
                  className="!px-0"
                >
                  View all
                </Button>
              </div>
              <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
                {data!.participations.map((p) => (
                  <li key={p.id}>
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent-subtle/50">
                      <Link to={`/student/projects/${p.project_id}`} className="min-w-0 flex-1">
                        <p className="break-words font-medium text-ink">
                          {p.title}
                        </p>
                        <p className="mt-0.5 break-words text-xs text-ink-muted">
                          {p.company_name}
                          {p.field ? ` · ${p.field}` : ''}
                          {formatDeadline(p.deadline)
                            ? ` · Due ${formatDeadline(p.deadline)}`
                            : ''}
                          {p.is_paid && p.compensation_amount ? ` · ${currencySymbol(p.currency)}${p.compensation_amount}` : ''}
                        </p>
                        {formatSubmittedAt(p.submitted_at) ? (
                          <p className="mt-0.5 break-words text-xs text-ink-subtle">
                            {formatSubmittedAt(p.submitted_at)}
                          </p>
                        ) : null}
                      </Link>
                      <div className="flex items-center gap-2">
                        <Chip tone={toneForStatus(p.status)}>
                          {labelForStatus(p.status)}
                        </Chip>
                        {p.payment_status === 'marked_paid' ? (
                          <button
                            type="button"
                            onClick={() => confirmPayment(p.id)}
                            disabled={confirming === p.id}
                            className="inline-flex items-center gap-1.5 rounded-md bg-brand px-3 py-1 text-xs font-semibold text-white transition hover:bg-brand/90 disabled:opacity-50"
                          >
                            {confirming === p.id ? <Spinner className="h-3 w-3" /> : null}
                            Confirm received
                          </button>
                        ) : p.payment_status ? (
                          <Chip tone={paymentTone(p.payment_status)}>
                            {paymentLabel(p.payment_status)}
                          </Chip>
                        ) : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </AppShell>
  )
}
