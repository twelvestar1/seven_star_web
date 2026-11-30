import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { useConfirmDialog } from '../../components/ui/ConfirmDialog'
import { PageHeader } from '../../components/ui/PageHeader'
import { toast } from '../../components/ui/Toast'
import { Skeleton } from '../../components/ui/Skeleton'
import { ApiError, api } from '../../lib/api'
import { useAuth } from '../../lib/auth'

type InviteInfo = {
  parentEmail: string
  studentDisplayName: string
  studentUsername: string
  studentEmail: string
  studentMajor?: string | null
  studentDateOfBirth?: string
  parentAccountExists?: boolean
}

function ageFromDob(dob?: string): number | null {
  if (!dob) return null
  const d = new Date(dob)
  if (Number.isNaN(d.getTime())) return null
  const now = new Date()
  let age = now.getFullYear() - d.getFullYear()
  const m = now.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1
  return age
}

export function ParentJoinPage() {
  const { token } = useParams()
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [info, setInfo] = useState<InviteInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const { ask, dialog: confirmDialog } = useConfirmDialog()

  useEffect(() => {
    if (!token) return
    void (async () => {
      try {
        const data = await api<InviteInfo>(`/parents/invite/${token}`)
        setInfo(data)
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : 'This invite link is invalid or expired.',
        )
      }
    })()
  }, [token])

  const emailMatches =
    Boolean(user && info) &&
    user!.role === 'parent' &&
    user!.email.toLowerCase() === info!.parentEmail.toLowerCase()

  function decide(decision: 'accept' | 'decline') {
    if (!token || !info) return
    ask({
      title:
        decision === 'accept'
          ? `Link with ${info.studentDisplayName}?`
          : `Decline ${info.studentDisplayName}?`,
      description:
        decision === 'accept' ? (
          <>
            Confirm you want to be parent/guardian for{' '}
            <strong>{info.studentDisplayName}</strong> ({info.studentEmail}).
          </>
        ) : (
          <>
            This invite for <strong>{info.studentDisplayName}</strong> (
            {info.studentEmail}) will be declined.
          </>
        ),
      confirmLabel: decision === 'accept' ? 'Accept link' : 'Decline invite',
      tone: decision === 'decline' ? 'danger' : 'primary',
      onConfirm: async () => {
        setPending(true)
        setError(null)
        try {
          const res = await api<{ next: string }>(
            `/parents/invite/${token}/decision`,
            {
              method: 'POST',
              body: JSON.stringify({ decision }),
            },
          )
          setFlash(res.next)
          toast.success(res.next)
          if (decision === 'accept') {
            navigate('/dashboard', { replace: true })
          }
        } catch (err) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Could not update invite.'
          setError(message)
          toast.error(message)
        } finally {
          setPending(false)
        }
      },
    })
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-lg px-4 py-12">
        <PageHeader
          title="Parent invite"
          description="Join 12 Star Learning to review and approve your child’s projects."
        />
        {error ? (
          <Alert variant="danger" title="Invite unavailable" className="mt-6">
            {error}
          </Alert>
        ) : null}
        {flash ? (
          <Alert variant="success" title="Done" className="mt-6">
            {flash}
          </Alert>
        ) : null}
        {info ? (
          <div className="mt-6 space-y-4 rounded-lg border border-line bg-surface p-4 md:p-6">
            <p className="text-ink">
              This student invited <strong>{info.parentEmail}</strong> as their
              parent/guardian. Confirm their details before you continue.
            </p>
            <dl className="grid gap-2 rounded-md border border-line bg-paper/60 p-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Full name
                </dt>
                <dd className="mt-0.5 text-ink">{info.studentDisplayName}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Email
                </dt>
                <dd className="mt-0.5 break-all text-ink">
                  {info.studentEmail}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Username
                </dt>
                <dd className="mt-0.5 text-ink">@{info.studentUsername}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Age
                </dt>
                <dd className="mt-0.5 text-ink">
                  {(() => {
                    const age = ageFromDob(info.studentDateOfBirth)
                    return age != null ? `${age} years` : '—'
                  })()}
                </dd>
              </div>
              {info.studentMajor ? (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                    Field / major
                  </dt>
                  <dd className="mt-0.5 text-ink">{info.studentMajor}</dd>
                </div>
              ) : null}
            </dl>

            {authLoading ? (
              <p className="text-sm text-ink-muted">Checking your session…</p>
            ) : emailMatches ? (
              <>
                <p className="text-sm text-ink-muted">
                  You’re logged in with this email. Accept to link accounts, or
                  decline if this wasn’t for you.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    className="w-full sm:w-auto"
                    loading={pending}
                    onClick={() => decide('accept')}
                  >
                    Accept link
                  </Button>
                  <Button
                    className="w-full sm:w-auto"
                    variant="secondary"
                    loading={pending}
                    onClick={() => decide('decline')}
                  >
                    Decline
                  </Button>
                </div>
              </>
            ) : user?.role === 'parent' ? (
              <Alert variant="warning" title="Different email">
                You’re logged in as {user.email}, but this invite was sent to{' '}
                {info.parentEmail}. Log out and sign in with the invited email,
                or ask the student to invite {user.email}.
              </Alert>
            ) : info.parentAccountExists ? (
              <>
                <p className="text-sm text-ink-muted">
                  An account already exists for this email. Log in to accept or
                  decline on your dashboard.
                </p>
                <Button className="w-full" to="/login">
                  Log in to accept
                </Button>
                <p className="text-sm text-ink-muted">
                  After login, open your parent home or return to this link.
                </p>
              </>
            ) : (
              <>
                <Button
                  className="w-full"
                  onClick={() =>
                    navigate(
                      `/register?role=parent&invite=${encodeURIComponent(token!)}`,
                    )
                  }
                >
                  Continue to register
                </Button>
                <p className="text-sm text-ink-muted">
                  Already have an account?{' '}
                  <Link to="/login" className="text-teal hover:underline">
                    Log in
                  </Link>
                </p>
              </>
            )}
          </div>
        ) : !error ? (
          <div className="mt-6 space-y-4 rounded-lg border border-line bg-surface p-4 md:p-6">
            <Skeleton variant="text" className="w-3/4" />
            <div className="grid gap-2 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton variant="text" className="w-1/3" />
                  <Skeleton variant="text" className="w-full" />
                </div>
              ))}
            </div>
            <Skeleton variant="card" className="h-10" />
          </div>
        ) : null}
      </div>
      {confirmDialog}
    </PublicShell>
  )
}
