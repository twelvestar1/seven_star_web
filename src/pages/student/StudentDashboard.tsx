import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'

export function StudentDashboard() {
  return (
    <AppShell>
      <PageHeader
        title="Next up"
        description="Your active projects and what needs attention."
      />

      <Alert variant="warning" title="Awaiting parent approval" className="mt-6">
        You requested to start &quot;Junior UX research assistant&quot;. Your parent
        needs to approve before work can begin.
      </Alert>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-ink">Active projects</h2>
        <ul className="mt-4 space-y-3">
          <li>
            <Card
              title="Junior UX research assistant"
              description="Deadline in 12 days · Paid project"
              href="/student/projects/p1"
              meta={<Chip tone="waiting">Awaiting parent</Chip>}
            />
          </li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-ink">Suggested for you</h2>
        <div className="mt-4">
          <Button variant="secondary" to="/survey">
            Retake career survey
          </Button>
        </div>
      </section>
    </AppShell>
  )
}
