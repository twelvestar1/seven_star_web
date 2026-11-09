import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'

export function CompanyDashboard() {
  return (
    <AppShell>
      <PageHeader
        title="Company home"
        description="Submissions to review and project status."
      />

      <ul className="mt-8 space-y-4">
        <li>
          <Card
            title="Submission ready for review"
            description="Junior UX research assistant — due within 5 business days"
            href="/company/reviews/sub-1"
            meta={<Chip tone="active">Review due</Chip>}
          />
        </li>
      </ul>

      <div className="mt-8">
        <Button to="/company/projects">Manage projects</Button>
      </div>
    </AppShell>
  )
}
