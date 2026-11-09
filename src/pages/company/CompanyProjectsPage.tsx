import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'

export function CompanyProjectsPage() {
  return (
    <AppShell>
      <PageHeader
        title="Your projects"
        description="Draft, published, and completed briefs."
        actions={
          <Button type="button" variant="secondary">
            Post new project
          </Button>
        }
      />

      <ul className="mt-8 space-y-4">
        <li>
          <Card
            title="Junior UX research assistant"
            description="Published · 2 active participations"
            meta={<Chip tone="success">Published</Chip>}
          />
        </li>
      </ul>
    </AppShell>
  )
}
