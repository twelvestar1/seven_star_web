import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { LoadingBlock } from '../../components/ui/Spinner'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'

type Preview = {
  studentId: string
  studentName: string
  status: string
  expired: boolean
  blockers: { code: string; message: string }[]
}

export function ParentDeletionConfirmPage() {
  const [params] = useSearchParams()
  const token = params.get('token')?.trim() ?? ''
  const [preview, setPreview] = useState<Preview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState(false)
  const [declining, setDeclining] = useState(false)
  const [done, setDone] = useState<'confirmed' | 'declined' | null>(null)

  useEffect(() => {
    if (!token) {
      setError('This confirm link is missing or invalid.')
      setLoading(false)
      return
    }
    void (async () => {
      try {
        const data = await api<Preview>(
          `/parent/deletion/confirm?token=${encodeURIComponent(token)}`,
        )
        setPreview(data)
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : 'This confirm link is invalid or has expired.',
        )
      } finally {
        setLoading(false)
      }
    })()
  }, [token])

  async function onConfirm() {
    if (!preview) return
    setConfirming(true)
    try {
      await api(`/parent/children/${preview.studentId}/deletion/confirm`, {
        method: 'POST',
        body: JSON.stringify({ token }),
      })
      setDone('confirmed')
      toast.success('Deletion confirmed and scheduled.')
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not confirm deletion.',
      )
    } finally {
      setConfirming(false)
    }
  }

  async function onDecline() {
    if (!preview) return
    setDeclining(true)
    try {
      await api(`/parent/children/${preview.studentId}/deletion/decline`, {
        method: 'POST',
        body: JSON.stringify({}),
      })
      setDone('declined')
      toast.success('Deletion request declined.')
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not decline.',
      )
    } finally {
      setDeclining(false)
    }
  }

  const pending = preview?.status === 'pending_parent' && !preview.expired

  return (
    <AppShell>
      <div className="mx-auto max-w-lg">
        <PageHeader
          title="Account deletion request"
          description="Review your child’s request. Confirming starts a 30-day wait before the account is closed."
        />

        {loading ? <LoadingBlock label="Checking this link…" className="mt-8" /> : null}

        {error ? (
          <Alert variant="danger" title="Link unavailable" className="mt-6">
            {error}
          </Alert>
        ) : null}

        {done === 'confirmed' ? (
          <Alert variant="success" title="Deletion scheduled" className="mt-6">
            The account will be closed after the cooling-off period. You can
            still follow this from the child profile.
          </Alert>
        ) : null}

        {done === 'declined' ? (
          <Alert variant="success" title="Request declined" className="mt-6">
            The deletion request was cancelled. The account stays open.
          </Alert>
        ) : null}

        {preview && !done ? (
          <section className="mt-6 space-y-4 rounded-xl border border-line bg-surface p-6">
            <p className="text-ink">
              <strong>{preview.studentName}</strong> asked to delete their
              account. Your confirmation is needed before this can proceed.
            </p>

            {preview.expired ? (
              <Alert variant="warning" title="Link expired">
                Ask your child to send a new deletion request, or review it
                from their profile.
              </Alert>
            ) : null}

            {preview.status !== 'pending_parent' && !preview.expired ? (
              <Alert variant="info" title="Already handled">
                This request is no longer waiting for confirmation.
              </Alert>
            ) : null}

            {preview.blockers.length > 0 ? (
              <div>
                <p className="text-sm text-ink-muted">
                  Open work must be resolved before deletion can proceed:
                </p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-ink-muted">
                  {preview.blockers.map((b, i) => (
                    <li key={i}>{b.message}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {pending ? (
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="danger"
                  loading={confirming}
                  disabled={preview.blockers.length > 0}
                  onClick={() => void onConfirm()}
                >
                  Confirm deletion
                </Button>
                <Button
                  variant="secondary"
                  loading={declining}
                  onClick={() => void onDecline()}
                >
                  Decline
                </Button>
              </div>
            ) : null}

            <p className="text-sm">
              <Link
                to={`/parent/children/${preview.studentId}`}
                className="text-brand hover:underline"
              >
                Open child profile
              </Link>
            </p>
          </section>
        ) : null}
      </div>
    </AppShell>
  )
}
