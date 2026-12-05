import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { useConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { toast } from '../../components/ui/Toast'
import { ListSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api, idempotencyKey } from '../../lib/api'

type ProjectRequest = {
  id: string
  title: string
  field: string
  description: string
  is_paid: boolean
  compensation_amount: string | null
  currency: string | null
  deadline: string | null
  company_name: string
  display_name: string
  username: string
}

type VisibilityRequest = {
  studentId: string
  username: string
  displayName: string
  headline: string | null
  publicSlug: string
  requestedAt: string | null
}

type PremiumRequest = {
  id: string
  studentId: string
  username: string
  displayName: string
  createdAt: string
  isUnder18: boolean
}

export function ParentApprovalsPage() {
  const [projectRequests, setProjectRequests] = useState<ProjectRequest[]>([])
  const [visibilityRequests, setVisibilityRequests] = useState<
    VisibilityRequest[]
  >([])
  const [premiumRequests, setPremiumRequests] = useState<PremiumRequest[]>([])
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const { ask, dialog: confirmDialog } = useConfirmDialog()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [projects, visibility, premium] = await Promise.all([
        api<{ requests: ProjectRequest[] }>('/parents/requests'),
        api<{ requests: VisibilityRequest[] }>('/parents/public-visibility'),
        api<{ requests: PremiumRequest[] }>('/parents/premium-requests'),
      ])
      setProjectRequests(projects.requests)
      setVisibilityRequests(visibility.requests)
      setPremiumRequests(premium.requests)
      setError(null)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not load approval requests.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function decideProject(req: ProjectRequest, decision: 'approve' | 'decline') {
    ask({
      title:
        decision === 'approve'
          ? `Approve “${req.title}”?`
          : `Decline “${req.title}”?`,
      description:
        decision === 'approve' ? (
          <>
            <strong>{req.display_name}</strong> can start this project with{' '}
            {req.company_name}.
          </>
        ) : (
          <>
            <strong>{req.display_name}</strong> will not be able to start this
            project.
          </>
        ),
      confirmLabel: decision === 'approve' ? 'Approve project' : 'Decline project',
      tone: decision === 'decline' ? 'danger' : 'primary',
      onConfirm: async () => {
        setFlash(null)
        try {
          const res = await api<{ next: string }>(
            `/parents/requests/${req.id}/decision`,
            {
              method: 'POST',
              body: JSON.stringify({ decision }),
              idempotencyKey: idempotencyKey(),
            },
          )
          setFlash(res.next)
          toast.success(res.next)
          setProjectRequests((prev) => prev.filter((r) => r.id !== req.id))
        } catch (err) {
          const message =
            err instanceof ApiError ? err.message : 'Could not save decision.'
          setError(message)
          toast.error(message)
        }
      },
    })
  }

  function decidePremium(req: PremiumRequest, decision: 'approve' | 'decline') {
    ask({
      title:
        decision === 'approve'
          ? `Approve premium for ${req.displayName}?`
          : `Decline premium for ${req.displayName}?`,
      description:
        decision === 'approve' ? (
          <>
            {req.isUnder18 ? (
              <>
                Approve premium for <strong>{req.displayName}</strong> (@
                {req.username}). Head to Billing to complete payment.
              </>
            ) : (
              <>
                <strong>{req.displayName}</strong> (@{req.username}) asked you
                to pay for premium. Go to Billing to complete checkout.
              </>
            )}
          </>
        ) : (
          <>
            <strong>{req.displayName}</strong> will not get premium access from
            this request.
          </>
        ),
      confirmLabel:
        decision === 'approve' ? 'Approve premium' : 'Decline premium',
      tone: decision === 'decline' ? 'danger' : 'primary',
      onConfirm: async () => {
        setFlash(null)
        try {
          const res = await api<{ next: string }>(
            `/parents/premium-requests/${req.id}/decision`,
            {
              method: 'POST',
              body: JSON.stringify({ decision }),
              idempotencyKey: idempotencyKey(),
            },
          )
          setFlash(res.next)
          toast.success(res.next)
          setPremiumRequests((prev) => prev.filter((r) => r.id !== req.id))
        } catch (err) {
          const message =
            err instanceof ApiError ? err.message : 'Could not save decision.'
          setError(message)
          toast.error(message)
        }
      },
    })
  }

  function decideVisibility(
    req: VisibilityRequest,
    decision: 'approve' | 'decline',
  ) {
    ask({
      title:
        decision === 'approve'
          ? `Make ${req.displayName}’s profile public?`
          : `Keep ${req.displayName}’s profile private?`,
      description:
        decision === 'approve' ? (
          <>
            Their public career page at /career/{req.publicSlug} will become
            visible.
          </>
        ) : (
          <>
            Public visibility stays off for <strong>{req.displayName}</strong>.
            They can request again later.
          </>
        ),
      confirmLabel:
        decision === 'approve' ? 'Approve visibility' : 'Keep private',
      tone: decision === 'decline' ? 'danger' : 'primary',
      onConfirm: async () => {
        setFlash(null)
        try {
          const res = await api<{ next: string }>(
            `/parents/children/${req.studentId}/public-visibility`,
            {
              method: 'POST',
              body: JSON.stringify({ decision }),
              idempotencyKey: idempotencyKey(),
            },
          )
          setFlash(res.next)
          toast.success(res.next)
          setVisibilityRequests((prev) =>
            prev.filter((r) => r.studentId !== req.studentId),
          )
        } catch (err) {
          const message =
            err instanceof ApiError ? err.message : 'Could not save decision.'
          setError(message)
          toast.error(message)
        }
      },
    })
  }

  const empty =
    !loading &&
    projectRequests.length === 0 &&
    visibilityRequests.length === 0 &&
    premiumRequests.length === 0

  return (
    <AppShell>
      <PageHeader
        title="Approval queue"
        description="Approve projects, public career-profile visibility, and premium purchases for your linked children."
      />

      {error ? (
        <Alert variant="danger" title="Something went wrong" className="mt-6">
          {error}
        </Alert>
      ) : null}
      {flash ? (
        <Alert variant="success" title="Decision saved" className="mt-6">
          {flash}
        </Alert>
      ) : null}

      {loading ? (
        <ListSkeleton count={3} />
      ) : null}

      {empty ? (
        <EmptyState
          className="mt-8"
          title="No pending requests"
          description="When your child starts a project, asks to publish their career profile, or requests premium, it will appear here."
        />
      ) : null}

      {premiumRequests.length > 0 ? (
        <section className="mt-8 animate-page-in">
          <h2 className="text-lg font-semibold text-ink">Premium subscription</h2>
          <ul className="mt-4 space-y-4">
            {premiumRequests.map((req) => (
              <li key={req.id}>
                <article className="max-w-3xl rounded-lg border border-line bg-surface p-4 md:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                        For {req.displayName}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-ink">
                        {req.isUnder18
                          ? 'Approve Student Premium'
                          : 'Pay for Student Premium'}
                      </h3>
                      <p className="mt-1 text-sm text-ink-muted">
                        @{req.username} ·{' '}
                        {req.isUnder18
                          ? 'unlocks paid career resources via Stripe'
                          : 'asked you to pay for premium'}
                      </p>
                    </div>
                    <Chip tone="waiting">Pending</Chip>
                  </div>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    {req.isUnder18 ? (
                      <Button
                        type="button"
                        onClick={() => decidePremium(req, 'approve')}
                      >
                        Approve premium
                      </Button>
                    ) : (
                      <Button type="button" to="/billing">
                        Go to Billing to pay
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => decidePremium(req, 'decline')}
                    >
                      Decline
                    </Button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {visibilityRequests.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-ink">
            Public career profile
          </h2>
          <ul className="mt-4 space-y-4">
            {visibilityRequests.map((req) => (
              <li key={req.studentId}>
                <article className="max-w-3xl rounded-lg border border-line bg-surface p-4 md:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                        For {req.displayName}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-ink">
                        Make career profile public
                      </h3>
                      <p className="mt-1 text-sm text-ink-muted">
                        @{req.username} · /career/{req.publicSlug}
                      </p>
                      {req.headline ? (
                        <p className="mt-2 text-sm text-ink-muted">
                          {req.headline}
                        </p>
                      ) : null}
                    </div>
                    <Chip tone="waiting">Pending</Chip>
                  </div>
                  <Alert variant="info" title="What becomes public" className="mt-4">
                    Display name, optional headline, and projects they choose —
                    never email, phone, age, or school.
                  </Alert>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button
                      type="button"
                      onClick={() => decideVisibility(req, 'approve')}
                    >
                      Approve profile visibility
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => decideVisibility(req, 'decline')}
                    >
                      Keep private
                    </Button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {projectRequests.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-ink">Projects</h2>
          <ul className="mt-4 space-y-6">
            {projectRequests.map((req) => (
              <li key={req.id}>
                <article className="max-w-3xl rounded-lg border border-line bg-surface p-4 md:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                        For {req.display_name}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-ink">
                        {req.title}
                      </h3>
                    </div>
                    <Chip tone="waiting">Pending</Chip>
                  </div>

                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="font-semibold text-ink">Company</dt>
                      <dd className="text-ink-muted">{req.company_name}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-ink">Compensation</dt>
                      <dd className="text-ink-muted">
                        {req.is_paid
                          ? `Paid ${req.compensation_amount ?? ''} ${req.currency ?? 'USD'} — company pays your child directly`
                          : 'Unpaid / experience'}
                      </dd>
                    </div>
                    {req.deadline ? (
                      <div>
                        <dt className="font-semibold text-ink">Deadline</dt>
                        <dd className="text-ink-muted">
                          {new Date(req.deadline).toLocaleDateString()}
                        </dd>
                      </div>
                    ) : null}
                  </dl>

                  <p className="mt-4 text-sm text-ink-muted">{req.description}</p>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button
                      type="button"
                      onClick={() => decideProject(req, 'approve')}
                    >
                      Approve
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => decideProject(req, 'decline')}
                    >
                      Decline
                    </Button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {confirmDialog}
    </AppShell>
  )
}
