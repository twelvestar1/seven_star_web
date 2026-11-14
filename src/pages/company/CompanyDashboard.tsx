import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { DUMMY_COMPANY_PROJECTS, DUMMY_SUBMISSIONS } from '../../data/dummy'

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
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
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
      setData({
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

  return (
    <AppShell>
      <PageHeader
        title="Company home"
        description="Review submissions promptly — ratings are 5–10 with sandwich feedback."
        actions={
          <>
            <Button to="/company/projects">Your projects</Button>
            <Button variant="tertiary" to="/company/profile">
              Profile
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
      ) : data ? (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Avatar
              src={data.company.logoUrl}
              name={data.company.company_name}
              size="md"
            />
            <div>
              <p className="text-lg font-semibold text-ink">
                {data.company.company_name}
              </p>
              <Chip
                tone={
                  data.company.verification_status === 'approved'
                    ? 'success'
                    : 'waiting'
                }
              >
                {data.company.verification_status}
              </Chip>
            </div>
            <ul className="ml-auto flex flex-wrap gap-3 text-sm">
              <li className="rounded-md border border-line px-3 py-1.5">
                <span className="text-ink-muted">Projects </span>
                <span className="font-semibold text-ink">
                  {data.stats.projects}
                </span>
              </li>
              <li className="rounded-md border border-line px-3 py-1.5">
                <span className="text-ink-muted">Waiting review </span>
                <span className="font-semibold text-ink">
                  {data.stats.submissionsWaiting}
                </span>
              </li>
            </ul>
          </div>

          {data.inbox.length > 0 ? (
            <Alert variant="info" title="Reviews due" className="mt-6">
              Aim to review within 5 business days so students get timely
              feedback.
            </Alert>
          ) : null}

          <section className="mt-8">
            <h2 className="text-lg font-semibold text-ink">Submissions inbox</h2>
            {data.inbox.length === 0 ? (
              <EmptyState
                className="mt-4"
                title="No submissions waiting"
                description="When students submit work on your projects, they appear here."
              />
            ) : (
              <ul className="mt-4 space-y-3">
                {data.inbox.map((s) => (
                  <li key={s.submissionId}>
                    <Card
                      title={s.projectTitle}
                      description={`${s.studentDisplayName} (@${s.studentUsername})`}
                      href={`/company/reviews/${s.submissionId}`}
                      meta={<Chip tone="active">Review due</Chip>}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-10">
            <h2 className="text-lg font-semibold text-ink">Projects</h2>
            {data.projects.length === 0 ? (
              <EmptyState
                className="mt-4"
                title="No projects yet"
                description="Create a project once your company is verified."
                action={<Button to="/company/projects">Manage projects</Button>}
              />
            ) : (
              <ul className="mt-4 space-y-3">
                {data.projects.map((p) => (
                  <li key={p.id}>
                    <Card
                      title={p.title}
                      description={
                        p.submissions_waiting
                          ? `${p.submissions_waiting} submission waiting`
                          : 'No open submissions'
                      }
                      href="/company/projects"
                      meta={
                        <Chip
                          tone={
                            p.status === 'published' ? 'success' : 'neutral'
                          }
                        >
                          {p.status === 'published' ? 'Published' : 'Draft'}
                        </Chip>
                      }
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </AppShell>
  )
}
