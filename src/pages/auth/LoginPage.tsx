import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ApiError } from '../../lib/api'
import { GuestOnly, useAuth } from '../../lib/auth'
import {
  collectErrors,
  firstFieldKey,
  focusField,
  hasFieldErrors,
  required,
  type FieldErrors,
} from '../../lib/formValidation'
import { roleHome } from '../../lib/roles'
import { AuthFormLayout } from './AuthFormLayout'

export function LoginPage() {
  return (
    <GuestOnly>
      <LoginForm />
    </GuestOnly>
  )
}

function LoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [pending, setPending] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormError(null)

    const fd = new FormData(e.currentTarget)
    const identifier = String(fd.get('identifier') ?? '')
    const password = String(fd.get('password') ?? '')

    const nextErrors = collectErrors([
      ['identifier', required(identifier, 'Enter your username or email.')],
      ['password', required(password)],
    ])

    setFieldErrors(nextErrors)
    if (hasFieldErrors(nextErrors)) {
      const key = firstFieldKey(nextErrors)
      if (key) focusField(key)
      return
    }

    setPending(true)
    try {
      const user = await login({
        usernameOrEmail: identifier.trim(),
        password,
      })
      navigate(roleHome(user.role), { replace: true })
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not sign in. Check your details and try again.'
      setFormError(message)
    } finally {
      setPending(false)
    }
  }

  function clearField(name: string) {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  return (
    <AuthFormLayout
      title="Log in"
      description="Sign in to your 7 STAR account."
      footer={
        <p>
          No account?{' '}
          <Link to="/register" className="text-teal hover:underline">
            Register
          </Link>
        </p>
      }
    >
      <form
        className="space-y-4"
        noValidate
        onSubmit={(e) => void onSubmit(e)}
      >
        {formError ? (
          <Alert variant="danger" title="Sign-in failed">
            {formError}
          </Alert>
        ) : null}
        <Input
          label="Username or email"
          name="identifier"
          autoComplete="username"
          required
          error={fieldErrors.identifier}
          onChange={() => clearField('identifier')}
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          error={fieldErrors.password}
          onChange={() => clearField('password')}
        />
        <p className="text-sm">
          <Link to="/forgot-password" className="text-teal hover:underline">
            Forgot password?
          </Link>
        </p>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? 'Signing in…' : 'Log in'}
        </Button>
      </form>
    </AuthFormLayout>
  )
}
