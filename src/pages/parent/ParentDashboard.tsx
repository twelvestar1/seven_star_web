import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { useConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Avatar } from '../../components/ui/Avatar'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'
import { DUMMY_PARENT_CHILDREN, DUMMY_PARENT_REQUESTS } from '../../data/dummy'
import { USE_DUMMY_DATA } from '../../lib/config'
import { useAuth } from '../../lib/auth'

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
  const { user } = useAuth()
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

  const queueCount = pendingApprovals || projectPending

  return (
    <AppShell>
      <PageHeader
        title={`Hi${user?.username ? `, ${user.username}` : ''}`}
        description="Approve with context — clear next steps, low anxiety."
        actions={
          <Button to="/parent/approvals">
            Approval queue
            {queueCount ? ` (${queueCount})` : ''}
          </Button>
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

      <div className="mt-6 space-y-8 animate-[fadeRise_450ms_ease-out]">
        <ul className="grid gap-3 sm:grid-cols-3">
          <li className="rounded-lg border border-line bg-surface px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Approvals waiting
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-ink">
              {queueCount}
            </p>
          </li>
          <li className="rounded-lg border border-line bg-surface px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Link requests
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-ink">
              {invites.length}
            </p>
          </li>
          <li className="rounded-lg border border-line bg-surface px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Linked students
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-ink">
              {children.length}
            </p>
          </li>
        </ul>

        <nav aria-label="Quick links" className="flex flex-wrap gap-2">
          {[
            { to: '/parent/approvals', label: 'Approvals' },
            { to: '/parent/profile', label: 'Profile' },
            { to: '/billing', label: 'Billing' },
          ].map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-md border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink-muted transition-colors hover:border-brand/40 hover:bg-accent-subtle hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {queueCount > 0 ? (
          <section className="rounded-xl border border-warning/30 bg-warning-subtle/40 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-warning">
              Needs your decision
            </p>
            <h2 className="mt-2 font-display text-xl font-semibold text-ink">
              {queueCount} item{queueCount === 1 ? '' : 's'} in the approval
              queue
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Review the project brief before you approve or decline.
            </p>
            <Button className="mt-4" to="/parent/approvals">
              Open queue
            </Button>
          </section>
        ) : null}

        {invites.length > 0 ? (
          <section>
            <h2 className="text-lg font-semibold text-ink">
              Student link requests
            </h2>
            <Alert variant="warning" title="Action needed" className="mt-3">
              Check the student details below before you accept. Decline if you
              do not recognise this person.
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
                          <dd className="mt-0.5 break-all text-ink">
                            {inv.email}
                          </dd>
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

        <section>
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
            <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {children.map((child) => (
                <li key={child.id}>
                  <Link
                    to={`/parent/children/${child.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent-subtle/50"
                  >
                    <Avatar
                      src={child.pictureUrl}
                      name={child.displayName}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-ink">
                        {child.displayName}{' '}
                        <span className="text-ink-muted">
                          (@{child.username})
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {child.activeProjects != null
                          ? `${child.activeProjects} active project${child.activeProjects === 1 ? '' : 's'} · View profile`
                          : 'View email, profile details, and activity'}
                      </p>
                    </div>
                    <Chip tone="success">View</Chip>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {confirmDialog}
    </AppShell>
  )
}
