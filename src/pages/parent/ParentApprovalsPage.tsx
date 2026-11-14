import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { ApiError, api } from '../../lib/api'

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

export function ParentApprovalsPage() {
  const [projectRequests, setProjectRequests] = useState<ProjectRequest[]>([])
  const [visibilityRequests, setVisibilityRequests] = useState<
    VisibilityRequest[]
  >([])
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [confirmDeclineId, setConfirmDeclineId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [projects, visibility] = await Promise.all([
        api<{ requests: ProjectRequest[] }>('/parents/requests'),
        api<{ requests: VisibilityRequest[] }>('/parents/public-visibility'),
      ])
      setProjectRequests(projects.requests)
      setVisibilityRequests(visibility.requests)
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

  async function decideProject(id: string, decision: 'approve' | 'decline') {
    setFlash(null)
    try {
      const res = await api<{ next: string }>(
        `/parents/requests/${id}/decision`,
        {
          method: 'POST',
          body: JSON.stringify({ decision }),
        },
      )
      setFlash(res.next)
      setConfirmDeclineId(null)
      setProjectRequests((prev) => prev.filter((r) => r.id !== id))
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not save decision.',
      )
    }
  }

  async function decideVisibility(
    studentId: string,
    decision: 'approve' | 'decline',
  ) {
    setFlash(null)
    try {
      const res = await api<{ next: string }>(
        `/parents/children/${studentId}/public-visibility`,
        {
          method: 'POST',
          body: JSON.stringify({ decision }),
        },
      )
      setFlash(res.next)
      setVisibilityRequests((prev) =>
        prev.filter((r) => r.studentId !== studentId),
      )
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not save decision.',
      )
    }
  }

  const empty =
    !loading &&
    projectRequests.length === 0 &&
    visibilityRequests.length === 0

  return (
    <AppShell>
      <PageHeader
        title="Approval queue"
        description="Approve projects and public career-profile visibility for your linked children."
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
        <p className="mt-8 text-ink-muted">Loading requests…</p>
      ) : null}

      {empty ? (
        <EmptyState
          className="mt-8"
          title="No pending requests"
          description="When your child starts a project or asks to publish their career profile, it will appear here."
        />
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
                      onClick={() =>
                        void decideVisibility(req.studentId, 'approve')
                      }
                    >
                      Approve profile visibility
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() =>
                        void decideVisibility(req.studentId, 'decline')
                      }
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
                          ? `Paid ${req.compensation_amount ?? ''} ${req.currency ?? ''} — company pays your child directly`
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

                  {confirmDeclineId === req.id ? (
                    <div className="mt-6 rounded-md border border-danger/30 bg-danger-subtle p-4">
                      <p className="text-sm font-semibold text-ink">
                        Decline this project?
                      </p>
                      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                        <Button
                          type="button"
                          variant="danger"
                          onClick={() => void decideProject(req.id, 'decline')}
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
                      <Button
                        type="button"
                        onClick={() => void decideProject(req.id, 'approve')}
                      >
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
        </section>
      ) : null}
    </AppShell>
  )
}
