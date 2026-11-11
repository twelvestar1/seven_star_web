import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { DUMMY_PARENT_CHILDREN, DUMMY_PARENT_REQUESTS } from '../../data/dummy'
import { USE_DUMMY_DATA } from '../../lib/config'

export function ParentDashboard() {
  const children = USE_DUMMY_DATA ? DUMMY_PARENT_CHILDREN : []
  const pending = USE_DUMMY_DATA ? DUMMY_PARENT_REQUESTS.length : 0

  return (
    <AppShell>
      <PageHeader
        title="Parent home"
        description="Approve safely with enough context — low anxiety, clear next steps."
        actions={
          <Button to="/parent/approvals">
            Approval queue{pending ? ` (${pending})` : ''}
          </Button>
        }
      />

      {pending > 0 ? (
        <Alert variant="warning" title="Action needed" className="mt-6">
          {pending} project{pending === 1 ? '' : 's'} waiting for your decision.
          Review the brief before you approve or decline.
        </Alert>
      ) : null}

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-ink">Linked children</h2>
        {children.length === 0 ? (
          <EmptyState
            className="mt-4"
            title="No linked students yet"
            description="Join with an invite link from your child, or ask them to send one from their account."
          />
        ) : (
          <ul className="mt-4 space-y-4">
            {children.map((child) => (
              <li key={child.id}>
                <Card
                  title={`${child.displayName} (@${child.username})`}
                  description={`${child.activeProjects} active project · ${child.pendingApprovals} waiting for approval`}
                  href="/parent/approvals"
                  meta={
                    child.pendingApprovals > 0 ? (
                      <Chip tone="waiting">Action needed</Chip>
                    ) : (
                      <Chip tone="success">Up to date</Chip>
                    )
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  )
}
