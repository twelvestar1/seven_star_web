import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import {
  DUMMY_PARTICIPATIONS,
  DUMMY_SUGGESTIONS,
} from '../../data/dummy'
import { useAuth } from '../../lib/auth'

type Dashboard = {
  role: 'student'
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
  const suggestions = USE_DUMMY_DATA ? DUMMY_SUGGESTIONS : []

  return (
    <AppShell>
      <PageHeader
        title={`Hi${user?.username ? `, ${user.username}` : ''}`}
        description="One place for what’s next — projects, parents, and your career story."
        actions={
          <Button to="/student/projects">Browse projects</Button>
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
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Needs action', value: data.stats.needsAction },
                { label: 'Awaiting parent', value: data.stats.awaitingParent },
                {
                  label: 'Linked guardians',
                  value: data.stats.linkedGuardians,
                },
                { label: 'Pending invites', value: data.stats.pendingInvites },
              ].map((stat) => (
                <li
                  key={stat.label}
                  className="rounded-lg border border-line bg-surface/90 px-4 py-3 transition-colors hover:border-brand/30"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                    {stat.label}
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-ink">
                    {stat.value}
                  </p>
                </li>
              ))}
            </ul>
          ) : null}

          <nav
            aria-label="Quick links"
            className="flex flex-wrap gap-2"
          >
            {[
              { to: '/student/projects', label: 'Projects' },
              { to: '/resources', label: 'Resources' },
              { to: '/student/coaching', label: 'Coaching' },
              { to: '/student/career', label: 'Career' },
              { to: '/student/invite-parent', label: 'Invite parent' },
              { to: '/student/profile', label: 'Profile' },
              { to: '/billing', label: 'Billing' },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="rounded-md border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink-muted transition-colors hover:border-brand/40 hover:bg-accent-subtle hover:text-brand"
              >
                {link.label}
              </Link>
            ))}
          </nav>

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
              <p className="mt-1 text-sm text-ink-muted">
                Browse the catalogue and start a project that fits your
                interests.
              </p>
              <Button className="mt-4" to="/student/projects">
                Find a project
              </Button>
            </section>
          )}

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
            {!data?.participations.length ? (
              <EmptyState
                className="mt-4"
                title="No projects yet"
                description="Browse the catalogue to find something that fits your interests."
                action={
                  <Button to="/student/projects">Browse projects</Button>
                }
              />
            ) : (
              <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
                {data.participations.map((p) => (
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
            )}
          </section>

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
