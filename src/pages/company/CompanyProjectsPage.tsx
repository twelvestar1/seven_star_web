import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { DUMMY_COMPANY_PROJECTS } from '../../data/dummy'
import { USE_DUMMY_DATA } from '../../lib/config'

export function CompanyProjectsPage() {
  const projects = USE_DUMMY_DATA ? DUMMY_COMPANY_PROJECTS : []

  return (
    <AppShell>
      <PageHeader
        title="Your projects"
        description="Post clearly labelled briefs — title, field, pay, deadline, deliverables."
        actions={
          <Button type="button" variant="secondary" disabled>
            New project (soon)
          </Button>
        }
      />

      {projects.length === 0 ? (
        <EmptyState
          className="mt-8"
          title="No projects yet"
          description="Once your company is approved, you can post paid or unpaid briefs."
        />
      ) : (
        <ul className="mt-8 space-y-4">
          {projects.map((p) => (
            <li key={p.id}>
              <Card
                title={p.title}
                description={
                  p.submissionsWaiting
                    ? `${p.submissionsWaiting} submission waiting for review`
                    : 'No open submissions'
                }
                href={
                  p.submissionsWaiting
                    ? '/company/reviews/sub-1'
                    : undefined
                }
                meta={
                  <Chip tone={p.status === 'published' ? 'success' : 'neutral'}>
                    {p.status === 'published' ? 'Published' : 'Draft'}
                  </Chip>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}
