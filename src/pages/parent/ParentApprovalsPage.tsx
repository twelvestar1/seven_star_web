import { useState } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { DUMMY_PARENT_REQUESTS } from '../../data/dummy'
import { USE_DUMMY_DATA } from '../../lib/config'

type Decision = 'approve' | 'decline' | null

export function ParentApprovalsPage() {
  const [requests, setRequests] = useState(
    USE_DUMMY_DATA ? DUMMY_PARENT_REQUESTS : [],
  )
  const [decisions, setDecisions] = useState<Record<string, Decision>>({})
  const [confirmDeclineId, setConfirmDeclineId] = useState<string | null>(null)

  function decide(id: string, decision: 'approve' | 'decline') {
    setDecisions((prev) => ({ ...prev, [id]: decision }))
    setConfirmDeclineId(null)
    setRequests((prev) => prev.filter((r) => r.id !== id))
  }

  return (
    <AppShell>
      <PageHeader
        title="Approval queue"
        description="See the project title, company, pay, deadline, and short description before you decide."
      />

      {Object.entries(decisions).map(([id, decision]) =>
        decision ? (
          <Alert
            key={id}
            variant={decision === 'approve' ? 'success' : 'info'}
            title={
              decision === 'approve'
                ? 'Project approved'
                : 'Project declined'
            }
            className="mt-6"
          >
            {decision === 'approve'
              ? 'Your child can now start this project. We will notify them.'
              : 'Your child was told the project was declined and what to do next.'}
          </Alert>
        ) : null,
      )}

      {requests.length === 0 && Object.keys(decisions).length === 0 ? (
        <EmptyState
          className="mt-8"
          title="No pending requests"
          description="When your child starts a project, it will appear here for approval."
        />
      ) : null}

      <ul className="mt-8 space-y-6">
        {requests.map((req) => (
          <li key={req.id}>
            <article className="max-w-3xl rounded-lg border border-line bg-surface p-4 md:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                    For {req.childName}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-ink">
                    {req.title}
                  </h2>
                </div>
                <Chip tone="waiting">Pending</Chip>
              </div>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-semibold text-ink">Company</dt>
                  <dd className="text-ink-muted">{req.company}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-ink">Compensation</dt>
                  <dd className="text-ink-muted">
                    {req.isPaid
                      ? `Paid ${req.compensation} — company pays your child directly; 12 Star Learning only tracks status`
                      : 'Unpaid / experience'}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-ink">Deadline</dt>
                  <dd className="text-ink-muted">{req.deadlineLabel}</dd>
                </div>
              </dl>

              <p className="mt-4 text-sm text-ink-muted">{req.description}</p>

              <Alert variant="info" title="Equal choice" className="mt-6">
                Declining is OK — both actions are equally available. No urgency
                tricks.
              </Alert>

              {confirmDeclineId === req.id ? (
                <div className="mt-6 rounded-md border border-danger/30 bg-danger-subtle p-4">
                  <p className="text-sm font-semibold text-ink">
                    Decline this project?
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    Your child will be told clearly that the project was
                    declined.
                  </p>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => decide(req.id, 'decline')}
                    >
                      Confirm decline
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setConfirmDeclineId(null)}
                    >
                      Keep reviewing
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Button type="button" onClick={() => decide(req.id, 'approve')}>
                    Approve
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setConfirmDeclineId(req.id)}
                  >
                    Decline
                  </Button>
                </div>
              )}
            </article>
          </li>
        ))}
      </ul>
    </AppShell>
  )
}
