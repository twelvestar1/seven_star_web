import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { useConfirmDialog } from '../../components/ui/ConfirmDialog'
import { PageHeader } from '../../components/ui/PageHeader'
import { toast } from '../../components/ui/Toast'
import { useAuth } from '../../lib/auth'
import { ApiError, api } from '../../lib/api'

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
  } | null
}

function BillingInner() {
  const { user } = useAuth()
  const [status, setStatus] = useState<BillingStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const { ask, dialog: confirmDialog } = useConfirmDialog()

  const load = useCallback(async () => {
    try {
      const data = await api<BillingStatus>('/billing/status')
      setStatus(data)
      setError(null)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not load billing status.',
      )
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function requestParentApproval() {
    ask({
      title: 'Request parent approval?',
      description:
        'Your linked parent/guardian will be asked to approve Student Premium before checkout.',
      confirmLabel: 'Send request',
      onConfirm: async () => {
        setPending(true)
        setFlash(null)
        try {
          const res = await api<{ next?: string }>('/billing/premium-request', {
            method: 'POST',
            body: JSON.stringify({}),
          })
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

  function startCheckout(planCode: string, label: string) {
    ask({
      title: `Start ${label} checkout?`,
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
          })
          if (res.url) {
            toast.info('Redirecting to Stripe…')
            window.location.assign(res.url)
          }
        } catch (err) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Checkout could not start. Check Stripe env keys.'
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

  const premium = status?.entitlements.find(
    (e) => e.planCode === 'student_premium' && e.status === 'active',
  )
  const company = status?.entitlements.find(
    (e) =>
      (e.planCode === 'company_monthly' || e.planCode === 'company_annual') &&
      e.status === 'active',
  )

  return (
    <>
      <PageHeader
        title="Billing"
        description="Stripe test-mode subscriptions for student premium and company posting. Access activates from verified webhooks — not the success redirect alone."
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
        <p className="mt-8 text-ink-muted">Loading…</p>
      ) : (
        <div className="mt-8 max-w-xl space-y-6">
          <Alert
            variant={status.stripeConfigured ? 'info' : 'warning'}
            title={
              status.stripeConfigured
                ? 'Online billing available'
                : 'Billing unavailable'
            }
          >
            {status.stripeConfigured
              ? 'Checkout opens in a secure payment window when you subscribe.'
              : 'Paid plans are not available yet. You can still use free features; check back soon or contact support if you need access.'}
          </Alert>

          {user?.role === 'student' ? (
            <section className="rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-ink">
                  Student Premium
                </h2>
                <Chip tone={premium ? 'success' : 'neutral'}>
                  {premium ? 'Active' : 'Not active'}
                </Chip>
              </div>
              <p className="mt-2 text-sm text-ink-muted">
                Unlocks paid career resources. Under 18s need parent approval
                first.
              </p>
              {status.premiumParentGate?.needsParent &&
              status.premiumParentGate.requestStatus !== 'approved' ? (
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <Button
                    type="button"
                    loading={pending}
                    onClick={requestParentApproval}
                  >
                    Request parent approval
                  </Button>
                  {status.premiumParentGate.requestStatus === 'pending' ? (
                    <Chip tone="waiting">Waiting for parent</Chip>
                  ) : null}
                </div>
              ) : (
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  {!premium ? (
                    <Button
                      type="button"
                      loading={pending}
                      disabled={!status.stripeConfigured}
                      onClick={() =>
                        startCheckout('student_premium', 'Student Premium')
                      }
                    >
                      Subscribe with Stripe
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      loading={pending}
                      onClick={openPortal}
                    >
                      Manage subscription
                    </Button>
                  )}
                </div>
              )}
            </section>
          ) : null}

          {user?.role === 'company' ? (
            <section className="rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-ink">
                  Company posting plan
                </h2>
                <Chip tone={company ? 'success' : 'neutral'}>
                  {company ? 'Active' : 'Not active'}
                </Chip>
              </div>
              <p className="mt-2 text-sm text-ink-muted">
                Required to publish projects (Stripe test mode).
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                {!company ? (
                  <>
                    <Button
                      type="button"
                      loading={pending}
                      disabled={!status.stripeConfigured}
                      onClick={() =>
                        startCheckout('company_monthly', 'monthly')
                      }
                    >
                      Monthly
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      loading={pending}
                      disabled={!status.stripeConfigured}
                      onClick={() =>
                        startCheckout('company_annual', 'annual')
                      }
                    >
                      Annual
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    loading={pending}
                    onClick={openPortal}
                  >
                    Manage subscription
                  </Button>
                )}
              </div>
            </section>
          ) : null}

          {user?.role === 'parent' ? (
            <Alert variant="info" title="Parent billing">
              Approve premium requests in Approvals, then complete checkout on
              behalf of your child when online billing is available.
            </Alert>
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
