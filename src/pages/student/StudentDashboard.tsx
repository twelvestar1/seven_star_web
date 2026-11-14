import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import {
  DUMMY_PARTICIPATIONS,
  DUMMY_SUGGESTIONS,
} from '../../data/dummy'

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
        title="Next up"
        description="Know what to do next — approvals, submissions, and your career profile."
        actions={
          <>
            <Button variant="secondary" to="/student/projects">
              Browse projects
            </Button>
            <Button variant="tertiary" to="/student/profile">
              Profile
            </Button>
            <Button variant="tertiary" to="/student/career">
              Career
            </Button>
          </>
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
        <>
          {data ? (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <li className="rounded-lg border border-line bg-surface px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                  Needs action
                </p>
                <p className="mt-1 text-2xl font-semibold text-ink">
                  {data.stats.needsAction}
                </p>
              </li>
              <li className="rounded-lg border border-line bg-surface px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                  Awaiting parent
                </p>
                <p className="mt-1 text-2xl font-semibold text-ink">
                  {data.stats.awaitingParent}
                </p>
              </li>
              <li className="rounded-lg border border-line bg-surface px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                  Linked guardians
                </p>
                <p className="mt-1 text-2xl font-semibold text-ink">
                  {data.stats.linkedGuardians}
                </p>
              </li>
              <li className="rounded-lg border border-line bg-surface px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                  Pending invites
                </p>
                <p className="mt-1 text-2xl font-semibold text-ink">
                  {data.stats.pendingInvites}
                </p>
              </li>
            </ul>
          ) : null}

          {nextUp ? (
            <Alert
              variant={
                nextUp.status === 'awaiting_parent' ? 'warning' : 'info'
              }
              title={labelForStatus(nextUp.status)}
              className="mt-6"
            >
              <span className="font-medium">{nextUp.title}</span> with{' '}
              {nextUp.company_name}.{' '}
              <Button
                variant="tertiary"
                to={`/student/projects/${nextUp.project_id}`}
                className="!px-0"
              >
                Open project
              </Button>
            </Alert>
          ) : null}

          <section className="mt-8">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-semibold text-ink">Your projects</h2>
              <Button variant="tertiary" to="/student/invite-parent" className="!px-0">
                Invite parent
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
              <ul className="mt-4 space-y-3">
                {data.participations.map((p) => (
                  <li key={p.id}>
                    <Card
                      title={p.title}
                      description={`${p.company_name} · ${p.field}`}
                      href={`/student/projects/${p.project_id}`}
                      meta={
                        <Chip tone={toneForStatus(p.status)}>
                          {labelForStatus(p.status)}
                        </Chip>
                      }
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {suggestions.length > 0 ? (
            <section className="mt-10">
              <h2 className="text-lg font-semibold text-ink">Suggestions</h2>
              <ul className="mt-4 space-y-3">
                {suggestions.map((s) => (
                  <li key={s.projectId}>
                    <Card
                      title={s.title}
                      description={s.reason}
                      href={`/student/projects/${s.projectId}`}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </AppShell>
  )
}
