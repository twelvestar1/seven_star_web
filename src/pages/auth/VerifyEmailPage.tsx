import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { LoadingBlock } from '../../components/ui/Spinner'
import { api, ApiError } from '../../lib/api'
import { AuthFormLayout } from './AuthFormLayout'

export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const [status, setStatus] = useState<'idle' | 'ok' | 'error'>('idle')
  const [message, setMessage] = useState<string>('')

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setMessage('Verification link is missing a token.')
      return
    }
    void (async () => {
      try {
        await api('/auth/verify-email', {
          method: 'POST',
          body: JSON.stringify({ token }),
        })
        setStatus('ok')
      } catch (err) {
        setStatus('error')
        setMessage(
          err instanceof ApiError
            ? err.message
            : 'Verification failed. Request a new email from your account settings.',
        )
      }
    })()
  }, [token])

  return (
    <AuthFormLayout title="Verify email" description="Confirming your email address…">
      {status === 'idle' ? (
        <LoadingBlock label="Verifying your email…" className="py-8" />
      ) : status === 'ok' ? (
        <Alert variant="success" title="Email verified">
          <Button to="/login" className="mt-3">
            Continue to log in
          </Button>
        </Alert>
      ) : (
        <Alert variant="danger" title="Could not verify">
          {message}{' '}
          <Link to="/login" className="text-teal hover:underline">
            Log in
          </Link>
        </Alert>
      )}
    </AuthFormLayout>
  )
}
