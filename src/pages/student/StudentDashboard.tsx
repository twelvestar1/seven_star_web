import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import {
  DUMMY_PARTICIPATIONS,
  DUMMY_SUGGESTIONS,
} from '../../data/dummy'
import { useAuth } from '../../lib/auth'
import { cn } from '../../lib/cn'

type Dashboard = {
  role: 'student'
  displayName?: string | null
  stats: {
    activeProjects: number
    awaitingParent: number
    needsAction: number
    pendingInvites: number
    linkedGuardians: number
  }
  participations: Array<{
    id: string
    status: string
    project_id: string
    title: string
    field: string
    company_name: string
    updated_at: string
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

export function StudentDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    if (USE_DUMMY_DATA) {
      setData({
        role: 'student',
        displayName: 'Alex',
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
        participations: DUMMY_PARTICIPATIONS.map((p) => ({
          id: p.id,
          status: p.status,
          project_id: p.projectId,
          title: p.title,
          field: '',
          company_name: p.company,
          updated_at: '',
        })),
        career: null,
      })
      setLoading(false)
      return
    }
    try {
      const res = await api<Dashboard>('/me/dashboard')
      setData(res)
      setError(null)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not load dashboard.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const nextUp = data?.participations[0]
  const hasProjects = Boolean(data?.participations.length)
  const suggestions = USE_DUMMY_DATA ? DUMMY_SUGGESTIONS : []
  const greetName =
    data?.displayName?.trim() || user?.username || null

  const stats = data
    ? [
        {
          label: 'Needs action',
          value: data.stats.needsAction,
          to: hasProjects ? '/student/projects' : '/student/projects',
          hint: hasProjects ? 'Open your projects' : 'Browse the catalogue',
        },
        {
          label: 'Awaiting parent',
          value: data.stats.awaitingParent,
          to: '/student/invite-parent',
          hint: 'Guardians & invites',
        },
        {
          label: 'Linked guardians',
          value: data.stats.linkedGuardians,
          to: '/student/invite-parent',
          hint: 'Manage guardians',
        },
        {
          label: 'Pending invites',
          value: data.stats.pendingInvites,
          to: '/student/invite-parent',
          hint: 'Invite status',
        },
      ]
    : []

  return (
    <AppShell>
      <PageHeader
        className="md:items-center"
        title={`Hi${greetName ? `, ${greetName}` : ''}`}
        description="One place for what’s next — projects, parents, and your career story."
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
        <p className="mt-8 text-ink-muted">Loading your dashboard…</p>
      ) : (
        <div className="mt-6 space-y-8 animate-[fadeRise_450ms_ease-out]">
          {data ? (
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat) => (
                <li key={stat.label}>
                  <Link
                    to={stat.to}
                    className={cn(
                      'block rounded-lg border border-line bg-surface px-3.5 py-2.5 transition-colors',
                      'hover:border-brand/35 hover:bg-accent-subtle/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
                    )}
                  >
                    <p className="text-sm text-ink-muted">{stat.label}</p>
                    <p className="mt-0.5 font-display text-xl font-semibold text-ink">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-subtle">{stat.hint}</p>
                  </Link>
                </li>
              ))}
            </ul>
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
                Browse the catalogue and start a project that fits your
                interests. You can invite a parent anytime from the nav.
              </p>
              <Button className="mt-4" to="/student/projects">
                Find a project
              </Button>
            </section>
          )}

          {hasProjects ? (
            <section>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-semibold text-ink">Your projects</h2>
                <Button
                  variant="tertiary"
                  to="/student/projects"
                  className="!px-0"
                >
                  View all
                </Button>
              </div>
              <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
                {data!.participations.map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/student/projects/${p.project_id}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent-subtle/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">
                          {p.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-muted">
                          {p.company_name}
                          {p.field ? ` · ${p.field}` : ''}
                        </p>
                      </div>
                      <Chip tone={toneForStatus(p.status)}>
                        {labelForStatus(p.status)}
                      </Chip>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {suggestions.length > 0 ? (
            <section>
              <h2 className="text-lg font-semibold text-ink">Suggestions</h2>
              <ul className="mt-4 space-y-2">
                {suggestions.map((s) => (
                  <li key={s.projectId}>
                    <Link
                      to={`/student/projects/${s.projectId}`}
                      className="block rounded-lg border border-line bg-surface px-4 py-3 transition-colors hover:border-brand/40 hover:bg-accent-subtle/40"
                    >
                      <p className="font-medium text-ink">{s.title}</p>
                      <p className="mt-0.5 text-sm text-ink-muted">{s.reason}</p>
                    </Link>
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
