import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { DashboardSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { formatSubmittedAt } from '../../lib/dates'
import { DUMMY_COMPANY_PROJECTS, DUMMY_SUBMISSIONS } from '../../data/dummy'
import { SpotlightRail } from '../../components/landing/PartnerRail'
import { useSpotlights } from '../../hooks/useSpotlights'

type Dashboard = {
  role: 'company'
  company: {
    company_name: string
    verification_status: string
    logoUrl: string | null
  }
  stats: {
    projects: number
    published: number
    submissionsWaiting: number
    paymentsDue?: number
    paymentsAwaitingConfirmation?: number
    paymentsSettled?: number
  }
  projects: Array<{
    id: string
    title: string
    field: string
    status: string
    submissions_waiting: number
  }>
  inbox: Array<{
    submissionId: string
    projectId: string
    projectTitle: string
    submittedAt: string
    studentUsername: string
    studentDisplayName: string
    pictureUrl: string | null
  }>
}

export function CompanyDashboard() {
  const spotlights = useSpotlights()

  const { data, error, isLoading: loading } = useQuery({
    queryKey: ['company-dashboard'],
    queryFn: () => {
      if (USE_DUMMY_DATA) {
        const inbox = DUMMY_SUBMISSIONS.filter((s) => !s.reviewed).map((s) => ({
          submissionId: s.id,
          projectId: 'p1',
          projectTitle: s.projectTitle,
          submittedAt: s.submittedAtLabel,
          studentUsername: s.studentUsername,
          studentDisplayName: s.studentDisplayName,
          pictureUrl: null as string | null,
        }))
        return Promise.resolve<Dashboard>({
          role: 'company',
          company: {
            company_name: 'Demo Company',
            verification_status: 'approved',
            logoUrl: null,
          },
          stats: {
            projects: DUMMY_COMPANY_PROJECTS.length,
            published: DUMMY_COMPANY_PROJECTS.filter((p) => p.status === 'published')
              .length,
            submissionsWaiting: inbox.length,
          },
          projects: DUMMY_COMPANY_PROJECTS.map((p) => ({
            id: p.id,
            title: p.title,
            field: '',
            status: p.status,
            submissions_waiting: p.submissionsWaiting ?? 0,
          })),
          inbox,
        })
      }
      return api<Dashboard>('/me/dashboard')
    },
  })

  const errorMessage = error instanceof ApiError ? error.message : error ? 'Could not load dashboard.' : null
  const approved = data?.company.verification_status === 'approved'

  return (
    <AppShell>
      <PageHeader
        title={data?.company.company_name ?? 'Company home'}
        description="Review submissions promptly — ratings 5–10 with sandwich feedback."
        actions={
          <Button to="/company/projects">
            {approved ? 'Manage projects' : 'View projects'}
          </Button>
        }
      />

      {errorMessage ? (
        <Alert variant="danger" title="Could not load" className="mt-6">
          {errorMessage}
        </Alert>
      ) : null}

      {loading ? (
        <DashboardSkeleton />
      ) : data ? (
        <div className="mt-6 animate-page-in space-y-8">
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-surface p-4 md:p-5">
            <Avatar
              src={data.company.logoUrl}
              name={data.company.company_name}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-semibold text-ink">
                {data.company.company_name}
              </p>
              <Chip
                tone={approved ? 'success' : 'waiting'}
                className="mt-1"
              >
                {data.company.verification_status}
              </Chip>
            </div>
            <ul className="flex flex-wrap gap-3 text-sm">
              <li className="rounded-md border border-line px-3 py-1.5">
                <span className="text-ink-muted">Projects </span>
                <span className="font-semibold text-ink">
                  {data.stats.projects}
                </span>
              </li>
              <li className="rounded-md border border-line px-3 py-1.5">
                <span className="text-ink-muted">Waiting </span>
                <span className="font-semibold text-ink">
                  {data.stats.submissionsWaiting}
                </span>
              </li>
              {data.stats.paymentsDue ? (
                <li className="rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5">
                  <span className="text-amber-700">Payments due </span>
                  <span className="font-semibold text-amber-800">
                    {data.stats.paymentsDue}
                  </span>
                </li>
              ) : null}
              {data.stats.paymentsAwaitingConfirmation ? (
                <li className="rounded-md border border-line px-3 py-1.5">
                  <span className="text-ink-muted">Awaiting confirm </span>
                  <span className="font-semibold text-ink">
                    {data.stats.paymentsAwaitingConfirmation}
                  </span>
                </li>
              ) : null}
              {data.stats.paymentsSettled ? (
                <li className="rounded-md border border-success/30 bg-success-subtle/40 px-3 py-1.5">
                  <span className="text-success">Settled </span>
                  <span className="font-semibold text-success">
                    {data.stats.paymentsSettled}
                  </span>
                </li>
              ) : null}
            </ul>
          </div>

          {data.inbox.length > 0 ? (
            <section className="rounded-xl border border-line bg-linear-to-br from-info-subtle/50 via-surface to-surface p-5 md:p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-info">
                Reviews due
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold text-ink">
                {data.inbox.length} submission
                {data.inbox.length === 1 ? '' : 's'} waiting
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Aim to review within 5 business days so students get timely
                feedback.
              </p>
              <Button
                className="mt-4"
                to={`/company/reviews/${data.inbox[0].submissionId}`}
              >
                Review next
              </Button>
            </section>
          ) : null}

          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-semibold text-ink">
                Submissions inbox
              </h2>
            </div>
            {data.inbox.length === 0 ? (
              <EmptyState
                className="mt-4"
                title="No submissions waiting"
                description="When students submit work on your projects, they appear here."
              />
            ) : (
              <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
                {data.inbox.map((s) => (
                  <li key={s.submissionId}>
                    <Link
                      to={`/company/reviews/${s.submissionId}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent-subtle/50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-medium text-ink">
                          {s.projectTitle}
                        </p>
                        <p className="mt-0.5 break-words text-xs text-ink-muted">
                          {s.studentDisplayName} (@{s.studentUsername})
                        </p>
                        {formatSubmittedAt(s.submittedAt) ? (
                          <p className="mt-0.5 break-words text-xs text-ink-subtle">
                            {formatSubmittedAt(s.submittedAt)}
                          </p>
                        ) : null}
                      </div>
                      <Chip tone="active">Review</Chip>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-semibold text-ink">Projects</h2>
              <Button
                variant="tertiary"
                to="/company/projects"
                className="!px-0"
              >
                Manage
              </Button>
            </div>
            {data.projects.length === 0 ? (
              <EmptyState
                className="mt-4"
                title="No projects yet"
                description="Create a project once your company is verified."
                action={
                  <Button to="/company/projects">Manage projects</Button>
                }
              />
            ) : (
              <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
                {data.projects.map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/company/projects/${p.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent-subtle/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">
                          {p.title}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {p.submissions_waiting
                            ? `${p.submissions_waiting} waiting review`
                            : 'No open submissions'}
                        </p>
                      </div>
                      <Chip
                        tone={
                          p.status === 'published' ? 'success' : 'neutral'
                        }
                      >
                        {p.status === 'published' ? 'Published' : 'Draft'}
                      </Chip>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}
      {spotlights.length > 0 ? (
        <SpotlightRail
          items={spotlights}
          className="mt-10"
          header={
            <h2 className="text-lg font-semibold text-ink">
              12 STAR Learning Spotlights
            </h2>
          }
        />
      ) : null}
    </AppShell>
  )
}
