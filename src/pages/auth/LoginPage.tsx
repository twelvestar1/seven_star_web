import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ApiError, warmUpBackend } from '../../lib/api'
import { APP_CONFIG } from '../../config/app'
import { GuestOnly, isOtpLoginResult, useAuth } from '../../lib/auth'
import { USE_DUMMY_DATA } from '../../lib/config'
import { roleHome, type UserRole } from '../../lib/roles'
import {
  postAuthStudentDestination,
  savePendingProject,
  saveSurveySession,
} from '../../lib/surveySession'
import { AuthFormLayout } from './AuthFormLayout'

const DEMO_ROLES = [
  { role: 'student' as const, label: 'Student', hint: 'alex_star' },
  { role: 'parent' as const, label: 'Parent', hint: 'jordan_parent' },
  { role: 'company' as const, label: 'Company', hint: 'northline' },
  { role: 'admin' as const, label: 'Admin', hint: 'admin' },
]

export function LoginPage() {
  return (
    <GuestOnly>
      <LoginForm />
    </GuestOnly>
  )
}

function LoginForm() {
  const { login, loginAsDemo } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [slowHint, setSlowHint] = useState(false)
  const slowTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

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
    navigate(roleHome(role), { replace: true })
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSlowHint(false)
    setPending(true)
    clearTimeout(slowTimer.current)
    slowTimer.current = setTimeout(() => setSlowHint(true), 3000)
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
      clearTimeout(slowTimer.current)
      setPending(false)
      setSlowHint(false)
    }
  }

  async function onDemo(role: (typeof DEMO_ROLES)[number]['role']) {
    setError(null)
    setPending(true)
    try {
      const user = await loginAsDemo(role)
      await goHome(user.role)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed')
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthFormLayout
      title="Log in"
      description={
        USE_DUMMY_DATA
          ? 'UI preview mode — jump in with a demo role or type a demo username.'
          : `Sign in to your ${APP_CONFIG.name} account.`
      }
      footer={
        <p>
          No account?{' '}
          <Link to="/register" className="text-teal hover:underline">
            Register
          </Link>
        </p>
      }
    >
      {USE_DUMMY_DATA ? (
        <div className="mb-6 space-y-3">
          <p className="text-sm font-semibold text-ink">Continue as demo</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ROLES.map((item) => (
              <Button
                key={item.role}
                type="button"
                variant="secondary"
                disabled={pending}
                onClick={() => void onDemo(item.role)}
                className="flex-col !h-auto gap-0.5 py-3"
              >
                <span>{item.label}</span>
                <span className="text-xs font-normal text-ink-muted">
                  {item.hint}
                </span>
              </Button>
            ))}
          </div>
          <p className="text-xs text-ink-subtle">
            Dummy data is on (`USE_DUMMY_DATA`). No API required for browsing.
          </p>
        </div>
      ) : null}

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
          required={!USE_DUMMY_DATA}
          helperText={
            USE_DUMMY_DATA ? 'Any password works in dummy mode.' : undefined
          }
        />
        <p className="text-sm">
          <Link to="/forgot-password" className="text-teal hover:underline">
            Forgot password?
          </Link>
        </p>
        <Button type="submit" loading={pending} className="w-full">
          {pending
            ? slowHint
              ? 'Waking up the server…'
              : 'Signing in…'
            : 'Log in'}
        </Button>
        {pending && slowHint ? (
          <p className="mt-2 text-center text-xs text-ink-muted animate-page-in">
            First request may take a moment while the server starts up.
          </p>
        ) : null}
      </form>
    </AuthFormLayout>
  )
}
