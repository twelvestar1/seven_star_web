import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'

export function ParentApprovalsPage() {
  return (
    <AppShell>
      <PageHeader
        title="Approval queue"
        description="Review project details before your child starts."
      />

      <article className="mt-8 max-w-3xl rounded-lg border border-line bg-surface p-4 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">
            Junior UX research assistant
          </h2>
          <Chip tone="waiting">Pending</Chip>
        </div>
        <dl className="mt-4 grid gap-2 text-sm text-ink-muted">
          <div>
            <dt className="font-semibold text-ink">Company</dt>
            <dd>Northline Digital</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">Compensation</dt>
            <dd>Paid — status tracked in 7 STAR</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">Deadline</dt>
            <dd>30 days from approval</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-ink-muted">
          Short description: assist with user interviews and summarise findings.
          No direct messaging outside the platform.
        </p>

        <Alert variant="info" title="Equal choice" className="mt-6">
          Declining is OK — we will tell your child clearly what happens next.
        </Alert>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button type="button">Approve</Button>
          <Button type="button" variant="secondary">
            Decline
          </Button>
        </div>
      </article>
    </AppShell>
  )
}
