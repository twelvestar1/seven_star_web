import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { api, ApiError } from '../../lib/api'
import {
  collectErrors,
  firstFieldKey,
  focusField,
  hasFieldErrors,
  passwordField,
  type FieldErrors,
} from '../../lib/formValidation'
import { AuthFormLayout } from './AuthFormLayout'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const [done, setDone] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [pending, setPending] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormError(null)
    const fd = new FormData(e.currentTarget)
    const password = String(fd.get('password') ?? '')
    const nextErrors = collectErrors([['password', passwordField(password)]])
    setFieldErrors(nextErrors)
    if (hasFieldErrors(nextErrors)) {
      const key = firstFieldKey(nextErrors)
      if (key) focusField(key)
      return
    }

    setPending(true)
    try {
      await api('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token,
          password,
        }),
      })
      setDone(true)
    } catch (err) {
      if (err instanceof ApiError && err.hasFieldErrors) {
        setFieldErrors(err.fields)
        const key = firstFieldKey(err.fields)
        if (key) focusField(key)
        setFormError(err.message)
      } else {
        const message =
          err instanceof ApiError
            ? err.message
            : 'Reset failed. Request a new link and try again.'
        setFormError(message)
      }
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
        <div className="space-y-4">
          <Alert variant="success" title="Password updated">
            Your new password is saved. You can log in now.
          </Alert>
          <Button to="/login" className="w-full">
            Log in with your new password
          </Button>
          <p className="text-center text-sm text-ink-muted">
            Need a different account?{' '}
            <Link to="/register" className="font-semibold text-teal hover:underline">
              Create account
            </Link>
          </p>
        </div>
      ) : (
        <form
          className="space-y-4"
          noValidate
          onSubmit={(e) => void onSubmit(e)}
        >
          {formError ? (
            <Alert variant="danger" title="Reset failed">
              {formError}
            </Alert>
          ) : null}
          <Input
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            helperText="At least 8 characters."
            error={fieldErrors.password}
            onChange={() =>
              setFieldErrors((prev) => {
                if (!prev.password) return prev
                const next = { ...prev }
                delete next.password
                return next
              })
            }
          />
          <Button type="submit" loading={pending} className="w-full">
            {pending ? 'Saving…' : 'Update password'}
          </Button>
        </form>
      )}
    </AuthFormLayout>
  )
}
