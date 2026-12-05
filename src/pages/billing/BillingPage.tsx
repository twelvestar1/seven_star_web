import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { useConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { toast } from '../../components/ui/Toast'
import { useAuth } from '../../lib/auth'
import { DashboardSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api, idempotencyKey } from '../../lib/api'

type Plan = {
  code: string
  name: string
  audience: 'student' | 'company'
  description: string
  interval: 'month' | 'year' | 'one_time'
  priceAmount: number
  currency: string
  features: string[]
  trialDays: number
  sortOrder: number
}

type Transaction = {
  id: string
  planCode: string
  type: string
  amount: number
  currency: string
  status: string
  description: string
  createdAt: string
}

type ChildAwaitingPayment = {
  studentId: string
  username: string
  displayName: string
  requestId: string
  isUnder18: boolean
}

type BillingStatus = {
  stripeConfigured: boolean
  entitlements: {
    planCode: string
    status: string
    currentPeriodEnd: string | null
  }[]
  premiumParentGate: {
    needsParent: boolean
    requestStatus: string | null
    canCheckout: boolean
    hasLinkedParent: boolean
  } | null
  childrenAwaitingPayment: ChildAwaitingPayment[] | null
}

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    minimumFractionDigits: 2,
  }).format(amount / 100)
}

function intervalLabel(interval: string) {
  switch (interval) {
    case 'month':
      return '/mo'
    case 'year':
      return '/yr'
    case 'one_time':
      return 'one-time'
    default:
      return ''
  }
}

function BillingInner() {
  const { user } = useAuth()
  const [plans, setPlans] = useState<Plan[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [status, setStatus] = useState<BillingStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [invitePending, setInvitePending] = useState(false)
  const [inviteSent, setInviteSent] = useState(false)
  const [invitedEmail, setInvitedEmail] = useState<string | null>(null)
  const { ask, dialog: confirmDialog } = useConfirmDialog()

  const load = useCallback(async () => {
    try {
      const [billingData, plansData, txData] = await Promise.all([
        api<BillingStatus>('/billing/status'),
        api<{ plans: Plan[] }>('/plans'),
        api<{ transactions: Transaction[] }>('/billing/transactions'),
      ])
      setStatus(billingData)
      setPlans(plansData.plans)
      setTransactions(txData.transactions)
      setError(null)

      if (
        billingData.premiumParentGate?.needsParent &&
        !billingData.premiumParentGate.hasLinkedParent
      ) {
        try {
          const inv = await api<{
            invites: { id: string; parentEmail: string; status: string }[]
          }>('/me/invitations')
          if (inv.invites?.length > 0) {
            setInviteSent(true)
            setInvitedEmail(inv.invites[0].parentEmail)
          }
        } catch {
          // non-critical — just show the form
        }
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not load billing status.',
      )
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function sendParentInvite(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const parentEmail = String(fd.get('parentEmail') ?? '').trim()
    if (!parentEmail) return
    setInvitePending(true)
    setError(null)
    try {
      await api('/me/invitations', {
        method: 'POST',
        body: JSON.stringify({ parentEmail }),
      })
      setInviteSent(true)
      setInvitedEmail(parentEmail)
      toast.success(`Invite sent to ${parentEmail}`)
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not send invite.'
      setError(message)
      toast.error(message)
    } finally {
      setInvitePending(false)
    }
  }

  function requestParentApproval() {
    ask({
      title: 'Request parent approval?',
      description:
        'Your linked parent/guardian will be asked to approve before you can subscribe.',
      confirmLabel: 'Send request',
      onConfirm: async () => {
        setPending(true)
        setFlash(null)
        try {
          const res = await api<{ next?: string }>(
            '/billing/premium-request',
            {
              method: 'POST',
              body: JSON.stringify({}),
              idempotencyKey: idempotencyKey(),
            },
          )
          const message = res.next ?? 'Parent approval requested.'
          setFlash(message)
          toast.success(message)
          await load()
        } catch (err) {
          const message =
            err instanceof ApiError ? err.message : 'Request failed'
          setError(message)
          toast.error(message)
        } finally {
          setPending(false)
        }
      },
    })
  }

  function startCheckout(planCode: string, planName: string) {
    ask({
      title: `Subscribe to ${planName}?`,
      description:
        'You will be redirected to Stripe to complete payment. Access unlocks after Stripe confirms.',
      confirmLabel: 'Continue to Stripe',
      onConfirm: async () => {
        setPending(true)
        setFlash(null)
        try {
          const res = await api<{ url: string }>('/billing/checkout', {
            method: 'POST',
            body: JSON.stringify({ planCode }),
            idempotencyKey: idempotencyKey(),
          })
          if (res.url) {
            toast.info('Redirecting to Stripe…')
            window.location.assign(res.url)
          }
        } catch (err) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Checkout could not start.'
          setError(message)
          toast.error(message)
        } finally {
          setPending(false)
        }
      },
    })
  }

  function startCheckoutForChild(
    planCode: string,
    planName: string,
    studentId: string,
    childName: string,
  ) {
    ask({
      title: `Subscribe to ${planName} for ${childName}?`,
      description:
        'You will be redirected to Stripe to complete payment on behalf of your child.',
      confirmLabel: 'Continue to Stripe',
      onConfirm: async () => {
        setPending(true)
        setFlash(null)
        try {
          const res = await api<{ url: string }>('/billing/checkout', {
            method: 'POST',
            body: JSON.stringify({ planCode, forStudentId: studentId }),
            idempotencyKey: idempotencyKey(),
          })
          if (res.url) {
            toast.info('Redirecting to Stripe…')
            window.location.assign(res.url)
          }
        } catch (err) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Checkout could not start.'
          setError(message)
          toast.error(message)
        } finally {
          setPending(false)
        }
      },
    })
  }

  function openPortal() {
    ask({
      title: 'Open billing portal?',
      description:
        'You can update payment details or cancel your subscription in Stripe’s customer portal.',
      confirmLabel: 'Open portal',
      onConfirm: async () => {
        setPending(true)
        try {
          const res = await api<{ url: string }>('/billing/portal', {
            method: 'POST',
            body: JSON.stringify({}),
          })
          if (res.url) {
            toast.info('Opening billing portal…')
            window.location.assign(res.url)
          }
        } catch (err) {
          const message =
            err instanceof ApiError ? err.message : 'Portal unavailable'
          setError(message)
          toast.error(message)
        } finally {
          setPending(false)
        }
      },
    })
  }

  const activeEntitlement = status?.entitlements.find(
    (e) => e.status === 'active',
  )
  const audience = user?.role === 'company' ? 'company' : 'student'
  const availablePlans = plans.filter((p) => p.audience === audience)
  const studentPlans = plans.filter((p) => p.audience === 'student')

  const gate = status?.premiumParentGate
  const isUnder18Student = user?.role === 'student' && gate?.needsParent === true
  const is18PlusStudent = user?.role === 'student' && gate != null && !gate.needsParent

  const showRequestApproval = isUnder18Student
    && (!gate?.requestStatus || gate.requestStatus === 'declined')
    && !activeEntitlement
  const showWaitingForParent = isUnder18Student
    && gate?.requestStatus === 'pending'
    && !activeEntitlement
  const showApprovedAwaitingPayment = isUnder18Student
    && gate?.requestStatus === 'approved'
    && !activeEntitlement

  const show18PlusPlanCards = is18PlusStudent && !activeEntitlement
  const showAskParentOption = is18PlusStudent
    && gate?.hasLinkedParent
    && !activeEntitlement
    && gate?.requestStatus !== 'pending'
  const showPaymentRequestSent = is18PlusStudent
    && gate?.requestStatus === 'pending'
    && !activeEntitlement

  return (
    <>
      <PageHeader
        title="Billing"
        description="Manage your subscription. Access activates from verified Stripe webhooks."
      />

      {error ? (
        <Alert variant="danger" title="Billing error" className="mt-6">
          {error}
        </Alert>
      ) : null}
      {flash ? (
        <Alert variant="success" title="Updated" className="mt-6">
          {flash}
        </Alert>
      ) : null}

      {!status ? (
        <DashboardSkeleton />
      ) : (
        <div className="mt-8 max-w-2xl space-y-6">
          {!status.stripeConfigured ? (
            <Alert variant="warning" title="Billing unavailable">
              Paid plans are not available yet. You can still use free features;
              check back soon or contact support if you need access.
            </Alert>
          ) : null}

          {/* Active subscription */}
          {activeEntitlement ? (
            <section className="rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-ink">
                  Your subscription
                </h2>
                <Chip tone="success">Active</Chip>
              </div>
              <p className="mt-2 text-sm text-ink-muted">
                Plan: <strong className="text-ink">{activeEntitlement.planCode.replace(/_/g, ' ')}</strong>
                {activeEntitlement.currentPeriodEnd
                  ? ` · Renews ${new Date(activeEntitlement.currentPeriodEnd).toLocaleDateString()}`
                  : ''}
              </p>
              <div className="mt-4">
                <Button
                  type="button"
                  variant="secondary"
                  loading={pending}
                  onClick={openPortal}
                >
                  Manage subscription
                </Button>
              </div>
            </section>
          ) : null}

          {/* Under-18: request approval */}
          {showRequestApproval ? (
            <section className="rounded-lg border border-line bg-surface p-5">
              <h2 className="text-lg font-semibold text-ink">
                Parent approval required
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                Students under 18 need a parent or guardian to approve and pay
                for premium.
              </p>
              {gate?.requestStatus === 'declined' ? (
                <Alert variant="warning" title="Previous request declined" className="mt-3">
                  Your parent declined the last request. You can try again.
                </Alert>
              ) : null}

              {gate?.hasLinkedParent ? (
                <div className="mt-4">
                  <Button
                    type="button"
                    loading={pending}
                    onClick={requestParentApproval}
                  >
                    Request parent approval
                  </Button>
                </div>
              ) : inviteSent ? (
                <Alert variant="success" title="Invite sent" className="mt-4">
                  We sent an invite to{' '}
                  {invitedEmail ? <strong>{invitedEmail}</strong> : 'your parent'}.
                  Once they accept and link to your account, come back here to
                  request premium approval.
                </Alert>
              ) : (
                <form
                  className="mt-4 space-y-3"
                  noValidate
                  onSubmit={(e) => void sendParentInvite(e)}
                >
                  <p className="text-sm font-medium text-ink">
                    First, invite your parent or guardian:
                  </p>
                  <Input
                    label="Parent / guardian email"
                    name="parentEmail"
                    type="email"
                    required
                    placeholder="parent@example.com"
                    helperText="We'll send them a link to create an account and link to yours."
                  />
                  <Button type="submit" loading={invitePending}>
                    {invitePending ? 'Sending…' : 'Send invite'}
                  </Button>
                </form>
              )}
            </section>
          ) : null}

          {/* Under-18: waiting for parent */}
          {showWaitingForParent ? (
            <section className="rounded-lg border border-line bg-surface p-5">
              <h2 className="text-lg font-semibold text-ink">
                Waiting for parent
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                Your parent or guardian has been asked to approve and pay for
                premium. You will be notified when it is complete.
              </p>
              <Chip tone="waiting" className="mt-3">Pending parent review</Chip>
            </section>
          ) : null}

          {/* Under-18: approved, awaiting parent payment */}
          {showApprovedAwaitingPayment ? (
            <section className="rounded-lg border border-line bg-surface p-5">
              <h2 className="text-lg font-semibold text-ink">Approved</h2>
              <p className="mt-2 text-sm text-ink-muted">
                Your parent approved your premium request and will complete
                the payment. You will get access once payment is confirmed.
              </p>
              <Chip tone="success" className="mt-3">
                Approved — awaiting payment
              </Chip>
            </section>
          ) : null}

          {/* 18+ student or company: plan cards */}
          {(show18PlusPlanCards || (user?.role === 'company' && !activeEntitlement)) &&
          availablePlans.length > 0 ? (
            <section>
              <h2 className="text-lg font-semibold text-ink">
                Choose a plan
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {availablePlans.map((plan) => (
                  <article
                    key={plan.code}
                    className="flex flex-col rounded-lg border border-line bg-surface p-5"
                  >
                    <h3 className="text-base font-semibold text-ink">
                      {plan.name}
                    </h3>
                    <p className="mt-1 text-2xl font-bold text-ink">
                      {plan.priceAmount > 0
                        ? `${formatPrice(plan.priceAmount, plan.currency)}${intervalLabel(plan.interval)}`
                        : 'Free'}
                    </p>
                    {plan.trialDays > 0 ? (
                      <p className="mt-1 text-xs font-medium text-brand">
                        {plan.trialDays}-day free trial
                      </p>
                    ) : null}
                    {plan.description ? (
                      <p className="mt-2 text-sm text-ink-muted">
                        {plan.description}
                      </p>
                    ) : null}
                    {plan.features.length > 0 ? (
                      <ul className="mt-3 grow space-y-1 text-sm text-ink-muted">
                        {plan.features.map((f) => (
                          <li key={f} className="flex items-start gap-2">
                            <span className="mt-0.5 text-brand">✓</span>
                            {f}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="mt-4">
                      <Button
                        type="button"
                        loading={pending}
                        disabled={!status.stripeConfigured}
                        onClick={() => startCheckout(plan.code, plan.name)}
                        className="w-full"
                      >
                        Subscribe
                      </Button>
                    </div>
                  </article>
                ))}
              </div>

              {showAskParentOption ? (
                <div className="mt-4 rounded-lg border border-line bg-surface p-4">
                  <p className="text-sm text-ink-muted">
                    Or ask your linked guardian to pay on your behalf.
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    loading={pending}
                    onClick={requestParentApproval}
                    className="mt-3"
                  >
                    Ask guardian to pay
                  </Button>
                </div>
              ) : null}

              {showPaymentRequestSent ? (
                <Alert variant="info" title="Payment request sent" className="mt-4">
                  Your guardian has been asked to pay. You can still subscribe
                  yourself, or wait for them.
                </Alert>
              ) : null}
            </section>
          ) : null}

          {/* Parent: pay for children */}
          {user?.role === 'parent' && status ? (
            status.childrenAwaitingPayment &&
            status.childrenAwaitingPayment.length > 0 ? (
              <section>
                <h2 className="text-lg font-semibold text-ink">
                  Pay for premium
                </h2>
                <ul className="mt-4 space-y-4">
                  {status.childrenAwaitingPayment.map((child) => (
                    <li key={child.studentId}>
                      <article className="rounded-lg border border-line bg-surface p-5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                          For {child.displayName}
                        </p>
                        <p className="mt-1 text-sm text-ink-muted">
                          @{child.username} ·{' '}
                          {child.isUnder18
                            ? 'You approved premium for this child.'
                            : 'Your child asked you to pay for premium.'}
                        </p>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          {studentPlans.map((plan) => (
                            <div
                              key={plan.code}
                              className="flex flex-col rounded-lg border border-line p-4"
                            >
                              <h3 className="text-base font-semibold text-ink">
                                {plan.name}
                              </h3>
                              <p className="mt-1 text-2xl font-bold text-ink">
                                {plan.priceAmount > 0
                                  ? `${formatPrice(plan.priceAmount, plan.currency)}${intervalLabel(plan.interval)}`
                                  : 'Free'}
                              </p>
                              <Button
                                type="button"
                                loading={pending}
                                disabled={!status.stripeConfigured}
                                onClick={() =>
                                  startCheckoutForChild(
                                    plan.code,
                                    plan.name,
                                    child.studentId,
                                    child.displayName,
                                  )
                                }
                                className="mt-3 w-full"
                              >
                                Pay for {child.displayName}
                              </Button>
                            </div>
                          ))}
                        </div>
                      </article>
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <Alert variant="info" title="Parent billing">
                No pending premium payment requests from your children.
                When a child requests premium, you will see checkout options
                here.
              </Alert>
            )
          ) : null}

          {!activeEntitlement &&
          !show18PlusPlanCards &&
          !isUnder18Student &&
          user?.role !== 'parent' &&
          availablePlans.length === 0 &&
          status.stripeConfigured ? (
            <p className="text-sm text-ink-muted">
              No subscription plans are available for your account type yet.
            </p>
          ) : null}
          {/* Transaction history */}
          {transactions.length > 0 ? (
            <section>
              <h2 className="text-lg font-semibold text-ink">
                Payment history
              </h2>
              <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-surface">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-line bg-paper text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="border-b border-line last:border-0"
                      >
                        <td className="whitespace-nowrap px-4 py-3 text-ink-muted">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-ink">
                          {tx.description}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-ink">
                          {formatPrice(tx.amount, tx.currency)}
                        </td>
                        <td className="px-4 py-3">
                          <Chip
                            tone={
                              tx.status === 'succeeded'
                                ? 'success'
                                : tx.status === 'failed'
                                  ? 'danger'
                                  : 'neutral'
                            }
                          >
                            {tx.status}
                          </Chip>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}
        </div>
      )}
      {confirmDialog}
    </>
  )
}

export function BillingPage() {
  const { user } = useAuth()
  if (!user) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-lg px-4 py-12">
          <PageHeader
            title="Billing"
            description="Log in to manage subscriptions."
          />
          <Button to="/login" className="mt-6">
            Log in
          </Button>
        </div>
      </PublicShell>
    )
  }
  return (
    <AppShell>
      <BillingInner />
    </AppShell>
  )
}

export function BillingSuccessPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-lg px-4 py-12">
        <PageHeader
          title="Checkout complete"
          description="If payment succeeded, premium access activates when Stripe confirms via webhook — this page alone does not unlock content."
        />
        <Button to="/billing" className="mt-6">
          Back to billing
        </Button>
      </div>
    </PublicShell>
  )
}

export function BillingCancelPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-lg px-4 py-12">
        <PageHeader
          title="Checkout canceled"
          description="No charge was made. You can try again anytime from Billing."
        />
        <Button to="/billing" className="mt-6">
          Back to billing
        </Button>
      </div>
    </PublicShell>
  )
}
