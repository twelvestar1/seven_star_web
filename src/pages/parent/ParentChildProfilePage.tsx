import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { WarningCircleIcon } from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { ProfileSkeleton } from '../../components/ui/PageSkeletons'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'

type ChildProfile = {
  id: string
  username: string
  email: string
  status: string
  createdAt: string
  emailVerifiedAt: string | null
  displayName: string
  dateOfBirth: string
  major: string | null
  strengths: string | null
  lastCreativeProject: string | null
  parentEmail: string | null
  headline: string | null
  isPublic: boolean
  publicParentApproved: boolean
  publicSuspended: boolean
  publicSlug: string | null
  pictureUrl: string | null
  linkedAt: string | null
}

type ActivityRow = {
  id: string
  status: string
  parentApprovalStatus: string
  title: string
  companyName: string
  updatedAt: string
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

function labelStatus(status: string) {
  return status.replace(/_/g, ' ')
}

export function ParentChildProfilePage() {
  const { id } = useParams()

  const { data, isLoading: loading, error: queryError } = useQuery({
    queryKey: ['parent-child', id],
    queryFn: () =>
      api<{ child: ChildProfile; activity: ActivityRow[] }>(
        `/parents/children/${id}`,
      ),
    enabled: Boolean(id),
  })

  const child = data?.child ?? null
  const activity = data?.activity ?? []
  const errorMsg = queryError instanceof ApiError
    ? queryError.message
    : queryError
      ? "Could not load this student's profile."
      : null
  const age = child ? ageFromDob(child.dateOfBirth) : null

  return (
    <AppShell>
      <PageHeader
        title={child?.displayName ?? 'Child profile'}
        description={
          child
            ? `Linked student · @${child.username}`
            : 'View details for a linked student.'
        }
        actions={
          <Button variant="tertiary" to="/dashboard">
            ← Dashboard
          </Button>
        }
      />

      {errorMsg ? (
        <Alert variant="danger" title="Could not load" className="mt-6">
          {errorMsg}
        </Alert>
      ) : null}

      {loading ? (
        <ProfileSkeleton />
      ) : child ? (
        <div className="mt-6 animate-page-in space-y-8">
          <section className="flex flex-wrap items-start gap-4 rounded-xl border border-line bg-surface p-5">
            <Avatar
              src={child.pictureUrl}
              name={child.displayName}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-semibold text-ink">
                {child.displayName}
              </h2>
              <p className="mt-0.5 text-sm text-ink-muted">@{child.username}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Chip
                  tone={child.status === 'active' ? 'success' : 'danger'}
                >
                  {child.status}
                </Chip>
                {child.publicSuspended ? (
                  <Chip tone="danger">Career suspended</Chip>
                ) : child.isPublic && child.publicParentApproved ? (
                  <Chip tone="success">Public career</Chip>
                ) : (
                  <Chip tone="neutral">Private career</Chip>
                )}
              </div>
            </div>
            <Button to="/parent/approvals" variant="secondary">
              Approvals
            </Button>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-ink">Account details</h2>
            <dl className="mt-4 grid gap-4 rounded-lg border border-line bg-surface p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Email
                </dt>
                <dd className="mt-1 break-all font-medium text-ink">
                  {child.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Email verified
                </dt>
                <dd className="mt-1 text-ink">
                  {child.emailVerifiedAt
                    ? new Date(child.emailVerifiedAt).toLocaleDateString()
                    : 'Not verified'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Date of birth
                </dt>
                <dd className="mt-1 text-ink">
                  {new Date(child.dateOfBirth).toLocaleDateString()}
                  {age != null ? ` · ${age} years` : ''}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Parent contact on file
                </dt>
                <dd className="mt-1 break-all text-ink">
                  {child.parentEmail ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Joined
                </dt>
                <dd className="mt-1 text-ink">
                  {new Date(child.createdAt).toLocaleDateString()}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Linked to you
                </dt>
                <dd className="mt-1 text-ink">
                  {child.linkedAt
                    ? new Date(child.linkedAt).toLocaleDateString()
                    : '—'}
                </dd>
              </div>
            </dl>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-ink">Profile</h2>
            <dl className="mt-4 grid gap-4 rounded-lg border border-line bg-surface p-4 text-sm sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Headline
                </dt>
                <dd className="mt-1 text-ink">{child.headline ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Field / major
                </dt>
                <dd className="mt-1 text-ink">{child.major ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Public page
                </dt>
                <dd className="mt-1 text-ink">
                  {child.publicSlug ? (
                    <Link
                      to={`/career/${child.publicSlug}`}
                      className="font-medium text-brand hover:underline"
                    >
                      /career/{child.publicSlug}
                    </Link>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Strengths
                </dt>
                <dd className="mt-1 whitespace-pre-wrap text-ink">
                  {child.strengths ?? '—'}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Most celebrated skill or project
                </dt>
                <dd className="mt-1 whitespace-pre-wrap text-ink">
                  {child.lastCreativeProject ?? '—'}
                </dd>
              </div>
            </dl>
          </section>

          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-semibold text-ink">
                Recent project activity
              </h2>
              <Button
                variant="tertiary"
                to="/parent/approvals"
                className="!px-0"
              >
                Approvals
              </Button>
            </div>
            {activity.length === 0 ? (
              <EmptyState
                className="mt-4"
                title="No project activity yet"
                description="When this student starts or submits projects, activity will appear here."
              />
            ) : (
              <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
                {activity.map((a) => (
                  <li
                    key={a.id}
                    className="flex flex-wrap items-start justify-between gap-2 px-4 py-3"
                  >
                    <div>
                      <p className="font-medium text-ink">{a.title}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {a.companyName} · {labelStatus(a.status)}
                        {a.parentApprovalStatus
                          ? ` · parent: ${labelStatus(a.parentApprovalStatus)}`
                          : ''}
                      </p>
                    </div>
                    <time className="text-xs text-ink-subtle">
                      {new Date(a.updatedAt).toLocaleDateString()}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {id ? <ChildDeletionSection studentId={id} /> : null}
        </div>
      ) : null}
    </AppShell>
  )
}

type ChildDeletionData = {
  blockers: { code: string; message: string }[]
  pending: {
    requestId: string
    status: 'pending_parent' | 'scheduled'
    dueAt: string
    requestedBy: 'self' | 'child'
  } | null
}

function ChildDeletionSection({ studentId }: { studentId: string }) {
  const qc = useQueryClient()
  const [password, setPassword] = useState('')
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [declining, setDeclining] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['child-deletion', studentId],
    queryFn: () =>
      api<ChildDeletionData>(`/parent/children/${studentId}/deletion`),
  })

  if (isLoading || !data) return null

  async function onInitiateDeletion(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api(`/parent/children/${studentId}/deletion`, {
        method: 'POST',
        body: JSON.stringify({ password, reason: reason || undefined }),
      })
      setPassword('')
      setReason('')
      setShowForm(false)
      qc.invalidateQueries({ queryKey: ['child-deletion', studentId] })
      qc.invalidateQueries({ queryKey: ['parent-child', studentId] })
      toast.success("Child's account scheduled for deletion.")
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not request deletion.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function onConfirm() {
    setConfirming(true)
    try {
      await api(`/parent/children/${studentId}/deletion/confirm`, {
        method: 'POST',
        body: JSON.stringify({}),
      })
      qc.invalidateQueries({ queryKey: ['child-deletion', studentId] })
      qc.invalidateQueries({ queryKey: ['parent-child', studentId] })
      toast.success('Deletion confirmed and scheduled.')
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not confirm.',
      )
    } finally {
      setConfirming(false)
    }
  }

  async function onDecline() {
    setDeclining(true)
    try {
      await api(`/parent/children/${studentId}/deletion/decline`, {
        method: 'POST',
        body: JSON.stringify({}),
      })
      qc.invalidateQueries({ queryKey: ['child-deletion', studentId] })
      qc.invalidateQueries({ queryKey: ['parent-child', studentId] })
      toast.success('Deletion request declined.')
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not decline.',
      )
    } finally {
      setDeclining(false)
    }
  }

  if (data.pending) {
    const dueDate = data.pending.dueAt
      ? new Date(data.pending.dueAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : null

    if (data.pending.status === 'pending_parent') {
      return (
        <section className="rounded-xl border border-warning/30 bg-warning-subtle/30 p-6">
          <div className="flex items-start gap-3">
            <WarningCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-warning">
                Your child requested account deletion
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                {data.pending.requestedBy === 'child'
                  ? 'Your child has asked to delete their account. Please confirm or decline.'
                  : 'You requested this deletion. Confirm to proceed.'}
              </p>
              <div className="mt-4 flex gap-3">
                <Button variant="danger" loading={confirming} onClick={onConfirm}>
                  Confirm deletion
                </Button>
                <Button
                  variant="secondary"
                  loading={declining}
                  onClick={onDecline}
                >
                  Decline
                </Button>
              </div>
            </div>
          </div>
        </section>
      )
    }

    return (
      <section className="rounded-xl border border-danger/30 bg-danger/5 p-6">
        <div className="flex items-start gap-3">
          <WarningCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-danger">
              Account scheduled for deletion
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              This account will be permanently deleted on {dueDate}.
            </p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="rounded-xl border border-danger/30 bg-surface p-6">
      <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-danger">
        <WarningCircleIcon className="h-4 w-4" aria-hidden />
        Danger zone
      </h3>

      {data.blockers.length > 0 ? (
        <div className="mt-4">
          <p className="text-sm text-ink-muted">
            This child has open work that must be resolved before deletion:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-ink-muted">
            {data.blockers.map((b, i) => (
              <li key={i}>{b.message}</li>
            ))}
          </ul>
        </div>
      ) : !showForm ? (
        <div className="mt-4">
          <p className="text-sm text-ink-muted">
            Permanently delete your child&apos;s account and all associated
            data. This action cannot be undone after the cooling-off period.
          </p>
          <div className="mt-4">
            <Button variant="danger" onClick={() => setShowForm(true)}>
              Delete child&apos;s account
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={onInitiateDeletion} className="mt-4 space-y-4">
          <p className="text-sm text-ink-muted">
            Enter your password to confirm. The account will enter a 30-day
            cooling-off period before permanent deletion.
          </p>
          <Input
            label="Your password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoFocus
          />
          <Textarea
            label="Reason (optional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            maxLength={500}
          />
          <div className="flex gap-3">
            <Button variant="danger" type="submit" loading={submitting}>
              Confirm deletion
            </Button>
            <Button
              variant="secondary"
              type="button"
              onClick={() => {
                setShowForm(false)
                setPassword('')
                setReason('')
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
