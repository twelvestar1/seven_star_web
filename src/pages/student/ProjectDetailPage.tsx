import { useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'

export function ProjectDetailPage() {
  const { projectId } = useParams()
  const title =
    projectId === 'p2'
      ? 'STEM outreach workshop helper'
      : 'Junior UX research assistant'

  return (
    <AppShell>
      <PageHeader
        title={title}
        description="Northline Digital · Paid · Deadline 30 days from start"
        actions={<Chip tone="active">Open</Chip>}
      />

      <div className="mt-8 max-w-3xl space-y-4 text-ink-muted">
        <p>
          Help run lightweight user interviews and summarise findings for a
          product team. You will work with a mentor async — no direct messaging
          with the company outside the platform.
        </p>
        <Alert variant="info" title="Under 18?">
          A parent must approve this project before you can submit work. We will
          email them with the full brief.
        </Alert>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button to={`/student/projects/${projectId}/submit`} variant="secondary" disabled>
          Submit work (after approval)
        </Button>
        <Button type="button" disabled>
          Request to start
        </Button>
      </div>
    </AppShell>
  )
}
