import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ApiError, warmUpBackend } from '../../lib/api'
import { APP_CONFIG } from '../../config/app'
import { GuestOnly, isOtpLoginResult, useAuth } from '../../lib/auth'
import { roleHome, type UserRole } from '../../lib/roles'
import {
  postAuthStudentDestination,
  savePendingProject,
  saveSurveySession,
} from '../../lib/surveySession'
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
  const location = useLocation()
  const [params] = useSearchParams()
  const fromState = (location.state as { from?: string } | null)?.from
  const returnTo =
    fromState?.startsWith('/') && !fromState.startsWith('//')
      ? fromState
      : null
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => { warmUpBackend() }, [])

  useEffect(() => {
    const survey = params.get('survey')
    const project = params.get('project')
    if (survey) saveSurveySession(survey)
    if (project) savePendingProject(project)
  }, [params])

  async function goHome(role: UserRole) {
    if (role === 'student') {
      const dest = await postAuthStudentDestination(roleHome('student'))
      navigate(dest, { replace: true })
      return
    }
    const next = params.get('next')
    if (next?.startsWith('/')) {
      navigate(next, { replace: true })
      return
    }
    if (returnTo) {
      navigate(returnTo, { replace: true })
      return
    }
    navigate(roleHome(role), { replace: true })
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setPending(true)
    const fd = new FormData(e.currentTarget)
    try {
      const result = await login({
        usernameOrEmail: String(fd.get('identifier') ?? ''),
        password: String(fd.get('password') ?? ''),
      })
      if (isOtpLoginResult(result)) {
        navigate('/verify-otp', {
          replace: true,
          state: {
            challengeId: result.challengeId,
            emailHint: result.emailHint,
            message: result.message,
            from: returnTo ?? undefined,
          },
        })
        return
      }
      await goHome(result.role)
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
      description={`Sign in to your ${APP_CONFIG.name} account.`}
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
        <Button type="submit" loading={pending} className="w-full">
          {pending ? 'Signing in…' : 'Log in'}
        </Button>
      </form>
    </AuthFormLayout>
  )
}
