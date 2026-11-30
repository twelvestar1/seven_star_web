import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { ProfileSkeleton } from '../../components/ui/PageSkeletons'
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
  const [child, setChild] = useState<ChildProfile | null>(null)
  const [activity, setActivity] = useState<ActivityRow[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!id) return
    setLoading(true)
    try {
      const res = await api<{ child: ChildProfile; activity: ActivityRow[] }>(
        `/parents/children/${id}`,
      )
      setChild(res.child)
      setActivity(res.activity)
      setError(null)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not load this student’s profile.',
      )
      setChild(null)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    void load()
  }, [load])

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

      {error ? (
        <Alert variant="danger" title="Could not load" className="mt-6">
          {error}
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
                  Last creative project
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
        </div>
      ) : null}
    </AppShell>
  )
}
