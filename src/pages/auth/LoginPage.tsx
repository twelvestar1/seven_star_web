import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ApiError } from '../../lib/api'
import { GuestOnly, useAuth } from '../../lib/auth'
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
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setPending(true)
    const fd = new FormData(e.currentTarget)
    try {
      const user = await login({
        usernameOrEmail: String(fd.get('identifier') ?? ''),
        password: String(fd.get('password') ?? ''),
      })
      navigate(roleHome(user.role), { replace: true })
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not sign in. Check your details and try again.'
      setError(message)
    } finally {
      setPending(false)
    }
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
      <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
        {error ? (
          <Alert variant="danger" title="Sign-in failed">
            {error}
          </Alert>
        ) : null}
        <Input
          label="Username or email"
          name="identifier"
          autoComplete="username"
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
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
