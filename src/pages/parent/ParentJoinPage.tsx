import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { ApiError, api } from '../../lib/api'

type InviteInfo = {
  parentEmail: string
  studentDisplayName: string
  studentUsername: string
}

export function ParentJoinPage() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [info, setInfo] = useState<InviteInfo | null>(null)
  const [error, setError] = useState<string | null>(null)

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
        {info ? (
          <div className="mt-6 space-y-4 rounded-lg border border-line bg-surface p-4 md:p-6">
            <p className="text-ink">
              <strong>{info.studentDisplayName}</strong> (@{info.studentUsername})
              invited <strong>{info.parentEmail}</strong>.
            </p>
            <Button
              className="w-full"
              onClick={() =>
                navigate(`/register?role=parent&invite=${encodeURIComponent(token!)}`)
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
          </div>
        ) : !error ? (
          <p className="mt-6 text-ink-muted">Checking invite…</p>
        ) : null}
      </div>
    </PublicShell>
  )
}
