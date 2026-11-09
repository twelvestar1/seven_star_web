import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { api, ApiError } from '../../lib/api'
import {
  collectErrors,
  emailField,
  firstFieldKey,
  focusField,
  hasFieldErrors,
  type FieldErrors,
} from '../../lib/formValidation'
import { AuthFormLayout } from './AuthFormLayout'

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [pending, setPending] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormError(null)
    const fd = new FormData(e.currentTarget)
    const email = String(fd.get('email') ?? '')
    const nextErrors = collectErrors([['email', emailField(email)]])
    setFieldErrors(nextErrors)
    if (hasFieldErrors(nextErrors)) {
      const key = firstFieldKey(nextErrors)
      if (key) focusField(key)
      return
    }

    setPending(true)
    try {
      await api('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      })
      setSent(true)
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not send reset email. Try again later.'
      setFormError(message)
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
        <form
          className="space-y-4"
          noValidate
          onSubmit={(e) => void onSubmit(e)}
        >
          {formError ? (
            <Alert variant="danger" title="Request failed">
              {formError}
            </Alert>
          ) : null}
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            error={fieldErrors.email}
            onChange={() =>
              setFieldErrors((prev) => {
                if (!prev.email) return prev
                const next = { ...prev }
                delete next.email
                return next
              })
            }
          />
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      )}
    </AuthFormLayout>
  )
}
