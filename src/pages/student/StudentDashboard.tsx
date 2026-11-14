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
  DUMMY_PROJECTS,
  DUMMY_SUGGESTIONS,
} from '../../data/dummy'
import { useAuth } from '../../lib/auth'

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

function isExternalLink(url: string): boolean {
  return /^https?:\/\//i.test(url)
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
        parent: {
          linked: true,
          pendingInvites: 0,
          awaitingParentProjects: 0,
        },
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
  const greetName = data?.displayName?.trim() || user?.username || null
  const parent = data?.parent
  const showParentNudge =
    parent &&
    (!parent.linked ||
      parent.pendingInvites > 0 ||
      parent.awaitingParentProjects > 0)
  const spotlights = data?.spotlights ?? []
  const resources = data?.resources ?? []
  const suggested = data?.suggestedProjects ?? []

  return (
    <AppShell>
      <PageHeader
        className="md:items-center"
        title={`Hi${greetName ? `, ${greetName}` : ''}`}
        description="Discover projects, useful picks, and what’s next for your career story."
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
        <div className="mt-6 space-y-10 animate-[fadeRise_450ms_ease-out]">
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

          {spotlights.length > 0 ? (
            <section>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-semibold text-ink">
                  Recommended for you
                </h2>
              </div>
              <ul className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
                {spotlights.map((s) => {
                  const body = (
                    <>
                      <img
                        src={s.imageUrl}
                        alt=""
                        className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                      />
                      <div className="p-4">
                        <p className="font-semibold text-ink">{s.title}</p>
                        {s.description ? (
                          <p className="mt-1 line-clamp-2 text-sm text-ink-muted">
                            {s.description}
                          </p>
                        ) : null}
                        {s.linkUrl ? (
                          <p className="mt-3 text-sm font-semibold text-brand">
                            Learn more →
                          </p>
                        ) : null}
                      </div>
                    </>
                  )
                  const className =
                    'group min-w-[260px] max-w-[280px] snap-start overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition hover:border-brand/35'
                  return (
                    <li key={s.id}>
                      {s.linkUrl ? (
                        isExternalLink(s.linkUrl) ? (
                          <a
                            href={s.linkUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`block ${className}`}
                          >
                            {body}
                          </a>
                        ) : (
                          <Link to={s.linkUrl} className={`block ${className}`}>
                            {body}
                          </Link>
                        )
                      ) : (
                        <div className={className}>{body}</div>
                      )}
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
        </div>
      )}
    </AppShell>
  )
}
