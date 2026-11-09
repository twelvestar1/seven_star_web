import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { api, ApiError } from '../../lib/api'
import { AuthFormLayout } from './AuthFormLayout'

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setPending(true)
    const fd = new FormData(e.currentTarget)
    try {
      await api('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: String(fd.get('email') ?? '') }),
      })
      setSent(true)
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not send reset email. Try again later.'
      setError(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthFormLayout
      title="Reset password"
      description="Enter your email and we will send a single-use reset link."
      footer={
        <Link to="/login" className="text-teal hover:underline">
          Back to log in
        </Link>
      }
    >
      {sent ? (
        <Alert variant="success" title="Check your email">
          If an account exists for that address, a reset link is on its way. The
          link expires after a short time.
        </Alert>
      ) : (
        <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
          {error ? (
            <Alert variant="danger" title="Request failed">
              {error}
            </Alert>
          ) : null}
          <Input label="Email" name="email" type="email" autoComplete="email" required />
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      )}
    </AuthFormLayout>
  )
}
