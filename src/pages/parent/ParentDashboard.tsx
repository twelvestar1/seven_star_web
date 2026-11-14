import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { useConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Avatar } from '../../components/ui/Avatar'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'
import { DUMMY_PARENT_CHILDREN, DUMMY_PARENT_REQUESTS } from '../../data/dummy'
import { USE_DUMMY_DATA } from '../../lib/config'

type PendingInvite = {
  id: string
  studentId: string
  username: string
  email: string
  displayName: string
  major: string | null
  dateOfBirth: string
  createdAt: string
  expiresAt: string
}

function ageFromDob(dob: string): number | null {
  const d = new Date(dob)
  if (Number.isNaN(d.getTime())) return null
  const now = new Date()
  let age = now.getFullYear() - d.getFullYear()
  const m = now.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1
  return age
}

export function ParentDashboard() {
  const [children, setChildren] = useState<
    Array<{
      id: string
      username: string
      displayName: string
      activeProjects?: number
      pendingApprovals?: number
      pictureUrl?: string | null
    }>
  >([])
  const [invites, setInvites] = useState<PendingInvite[]>([])
  const [projectPending, setProjectPending] = useState(0)
  const [pendingApprovals, setPendingApprovals] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const { ask, dialog: confirmDialog } = useConfirmDialog()

  const load = useCallback(async () => {
    setLoading(true)
    if (USE_DUMMY_DATA) {
      setChildren(
        DUMMY_PARENT_CHILDREN.map((c) => ({
          id: c.id,
          username: c.username,
          displayName: c.displayName,
          activeProjects: c.activeProjects,
          pendingApprovals: c.pendingApprovals,
          pictureUrl: null,
        })),
      )
      setInvites([])
      setProjectPending(DUMMY_PARENT_REQUESTS.length)
      setPendingApprovals(DUMMY_PARENT_REQUESTS.length)
      setLoading(false)
      return
    }
    try {
      const [dash, pendingInvites, requests] = await Promise.all([
        api<{
          stats: { pendingApprovals: number; projectApprovals: number }
          children: Array<{
            id: string
            username: string
            displayName: string
            activeProjects: number
            pictureUrl: string | null
          }>
        }>('/me/dashboard'),
        api<{ invites: PendingInvite[] }>('/parents/pending-invites'),
        api<{ requests: unknown[] }>('/parents/requests'),
      ])
      setChildren(
        dash.children.map((c) => ({
          id: c.id,
          username: c.username,
          displayName: c.displayName,
          activeProjects: c.activeProjects,
          pictureUrl: c.pictureUrl,
        })),
      )
      setInvites(pendingInvites.invites)
      setProjectPending(requests.requests.length)
      setPendingApprovals(dash.stats.pendingApprovals)
      setError(null)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not load your parent dashboard.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function decideInvite(inv: PendingInvite, decision: 'accept' | 'decline') {
    ask({
      title:
        decision === 'accept'
          ? `Link with ${inv.displayName}?`
          : `Decline ${inv.displayName}?`,
      description:
        decision === 'accept' ? (
          <>
            You will be linked as parent/guardian for{' '}
            <strong>{inv.displayName}</strong> ({inv.email}). You can then
            approve their projects and requests.
          </>
        ) : (
          <>
            <strong>{inv.displayName}</strong> ({inv.email}) will not be linked.
            They can send a new invite later.
          </>
        ),
      confirmLabel: decision === 'accept' ? 'Accept link' : 'Decline invite',
      tone: decision === 'decline' ? 'danger' : 'primary',
      onConfirm: async () => {
        setFlash(null)
        try {
          const res = await api<{ next: string }>(
            `/parents/pending-invites/${inv.id}/decision`,
            {
              method: 'POST',
              body: JSON.stringify({ decision }),
            },
          )
          setFlash(res.next)
          toast.success(res.next)
          setInvites((prev) => prev.filter((i) => i.id !== inv.id))
          if (decision === 'accept') await load()
        } catch (err) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Could not update invite.'
          setError(message)
          toast.error(message)
        }
      },
    })
  }

  return (
    <AppShell>
      <PageHeader
        title="Parent home"
        description="Approve safely with enough context — low anxiety, clear next steps."
        actions={
          <>
            <Button to="/parent/approvals">
              Approval queue
              {pendingApprovals || projectPending
                ? ` (${pendingApprovals || projectPending})`
                : ''}
            </Button>
            <Button variant="tertiary" to="/parent/profile">
              Profile
            </Button>
          </>
        }
      />

      {error ? (
        <Alert variant="danger" title="Something went wrong" className="mt-6">
          {error}
        </Alert>
      ) : null}
      {flash ? (
        <Alert variant="success" title="Done" className="mt-6">
          {flash}
        </Alert>
      ) : null}

      {invites.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-ink">
            Student link requests
          </h2>
          <Alert variant="warning" title="Action needed" className="mt-3">
            Check the student details below before you accept. Decline if you do
            not recognise this person.
          </Alert>
          <ul className="mt-4 space-y-4">
            {invites.map((inv) => {
              const age = ageFromDob(inv.dateOfBirth)
              return (
                <li key={inv.id}>
                  <article className="max-w-3xl rounded-lg border border-line bg-surface p-4 md:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                          Link request
                        </p>
                        <h3 className="mt-1 text-lg font-semibold text-ink">
                          {inv.displayName}
                        </h3>
                        <p className="mt-1 text-sm text-ink-muted">
                          Wants you as their parent/guardian
                        </p>
                      </div>
                      <Chip tone="waiting">Pending</Chip>
                    </div>
                    <dl className="mt-4 grid gap-2 rounded-md border border-line bg-paper/60 p-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                          Full name
                        </dt>
                        <dd className="mt-0.5 text-ink">{inv.displayName}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                          Email
                        </dt>
                        <dd className="mt-0.5 break-all text-ink">{inv.email}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                          Username
                        </dt>
                        <dd className="mt-0.5 text-ink">@{inv.username}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                          Age
                        </dt>
                        <dd className="mt-0.5 text-ink">
                          {age != null ? `${age} years` : '—'}
                        </dd>
                      </div>
                      {inv.major ? (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                            Field / major
                          </dt>
                          <dd className="mt-0.5 text-ink">{inv.major}</dd>
                        </div>
                      ) : null}
                    </dl>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                      <Button
                        type="button"
                        onClick={() => decideInvite(inv, 'accept')}
                      >
                        Accept link
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => decideInvite(inv, 'decline')}
                      >
                        Decline
                      </Button>
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}

      {projectPending > 0 ? (
        <Alert variant="warning" title="Action needed" className="mt-6">
          {projectPending} project{projectPending === 1 ? '' : 's'} waiting for
          your decision. Review the brief before you approve or decline.
        </Alert>
      ) : null}

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-ink">Linked children</h2>
        {loading ? (
          <p className="mt-4 text-ink-muted">Loading…</p>
        ) : children.length === 0 ? (
          <EmptyState
            className="mt-4"
            title="No linked students yet"
            description="When a student invites your email, the request appears above. You can also open their invite link while logged in."
          />
        ) : (
          <ul className="mt-4 space-y-4">
            {children.map((child) => (
              <li key={child.id}>
                <div className="flex items-start gap-3">
                  <Avatar
                    src={child.pictureUrl}
                    name={child.displayName}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <Card
                      title={`${child.displayName} (@${child.username})`}
                      description={
                        child.activeProjects != null
                          ? `${child.activeProjects} active project${child.activeProjects === 1 ? '' : 's'}`
                          : 'Open the approval queue to review projects and requests.'
                      }
                      href="/parent/approvals"
                      meta={<Chip tone="success">Linked</Chip>}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      {confirmDialog}
    </AppShell>
  )
}
