import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { api, ApiError } from '../../lib/api'
import { AuthFormLayout } from './AuthFormLayout'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setPending(true)
    const fd = new FormData(e.currentTarget)
    try {
      await api('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token,
          password: String(fd.get('password') ?? ''),
        }),
      })
      setDone(true)
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Reset failed. Request a new link and try again.'
      setError(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthFormLayout
      title="Choose a new password"
      description="Use the link from your email. Links expire after one use."
    >
      {!token ? (
        <Alert variant="warning" title="Missing token">
          Open the reset link from your email, or{' '}
          <Link to="/forgot-password" className="text-teal hover:underline">
            request a new one
          </Link>
          .
        </Alert>
      ) : done ? (
        <Alert variant="success" title="Password updated">
          <Link to="/login" className="text-teal hover:underline">
            Log in with your new password
          </Link>
        </Alert>
      ) : (
        <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
          {error ? (
            <Alert variant="danger" title="Reset failed">
              {error}
            </Alert>
          ) : null}
          <Input
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
          />
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? 'Saving…' : 'Update password'}
          </Button>
        </form>
      )}
    </AuthFormLayout>
  )
}
