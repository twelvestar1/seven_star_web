import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { DUMMY_COMPANY_PROJECTS, DUMMY_SUBMISSIONS } from '../../data/dummy'
import { USE_DUMMY_DATA } from '../../lib/config'

export function CompanyDashboard() {
  const projects = USE_DUMMY_DATA ? DUMMY_COMPANY_PROJECTS : []
  const inbox = USE_DUMMY_DATA
    ? DUMMY_SUBMISSIONS.filter((s) => !s.reviewed)
    : []

  return (
    <AppShell>
      <PageHeader
        title="Company home"
        description="Review submissions promptly — ratings are 5–10 with sandwich feedback."
        actions={<Button to="/company/projects">Your projects</Button>}
      />

      {inbox.length > 0 ? (
        <Alert variant="info" title="Reviews due" className="mt-6">
          Aim to review within 5 business days so students get timely feedback.
        </Alert>
      ) : null}

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-ink">Submissions inbox</h2>
        {inbox.length === 0 ? (
          <EmptyState
            className="mt-4"
            title="No submissions waiting"
            description="When students submit work on your projects, they appear here."
          />
        ) : (
          <ul className="mt-4 space-y-3">
            {inbox.map((s) => (
              <li key={s.id}>
                <Card
                  title={s.projectTitle}
                  description={`${s.studentDisplayName} (@${s.studentUsername}) · submitted ${s.submittedAtLabel}`}
                  href={`/company/reviews/${s.id}`}
                  meta={<Chip tone="active">Review due</Chip>}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-ink">Projects</h2>
        <ul className="mt-4 space-y-3">
          {projects.map((p) => (
            <li key={p.id}>
              <Card
                title={p.title}
                description={
                  p.submissionsWaiting
                    ? `${p.submissionsWaiting} submission waiting`
                    : 'No open submissions'
                }
                href="/company/projects"
                meta={
                  <Chip tone={p.status === 'published' ? 'success' : 'neutral'}>
                    {p.status === 'published' ? 'Published' : 'Draft'}
                  </Chip>
                }
              />
            </li>
          ))}
        </ul>
      </section>
    </AppShell>
  )
}
