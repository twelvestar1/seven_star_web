import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'

export function ParentDashboard() {
  return (
    <AppShell>
      <PageHeader
        title="Your children"
        description="Approvals and activity at a glance."
      />

      <ul className="mt-8 space-y-4">
        <li>
          <Card
            title="Alex (student)"
            description="1 request waiting for your decision"
            href="/parent/approvals"
            meta={<Chip tone="waiting">Action needed</Chip>}
          />
        </li>
      </ul>

      <div className="mt-8">
        <Button variant="secondary" to="/parent/approvals">
          Open approval queue
        </Button>
      </div>
    </AppShell>
  )
}
