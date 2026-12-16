import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { OtpInput } from '../../components/ui/OtpInput'
import { ApiError } from '../../lib/api'
import { GuestOnly, useAuth } from '../../lib/auth'
import { roleHome } from '../../lib/roles'
import { postAuthStudentDestination } from '../../lib/surveySession'
import { APP_CONFIG } from '../../config/app'
import { AuthFormLayout } from './AuthFormLayout'

type OtpLocationState = {
  challengeId?: string
  emailHint?: string
  message?: string
  from?: string
}

export function VerifyOtpPage() {
  return (
    <GuestOnly>
      <VerifyOtpForm />
    </GuestOnly>
  )
}

function VerifyOtpForm() {
  const { verifyOtp, resendOtp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state ?? {}) as OtpLocationState

  const challengeId = state.challengeId ?? ''
  const emailHint = state.emailHint ?? 'your email'
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(state.message ?? null)
  const [pending, setPending] = useState(false)
  const submittingRef = useRef(false)
  const RESEND_COOLDOWN = 60
  const [resendCountdown, setResendCountdown] = useState(RESEND_COOLDOWN)

  const startCountdown = useCallback(() => {
    setResendCountdown(RESEND_COOLDOWN)
  }, [])

  useEffect(() => {
    if (resendCountdown <= 0) return
    const timer = setTimeout(() => setResendCountdown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendCountdown])

  const canSubmit = useMemo(
    () => challengeId.length > 0 && /^\d{4}$/.test(code),
    [challengeId, code],
  )

  async function submitCode(nextCode: string) {
    if (!challengeId || !/^\d{4}$/.test(nextCode) || submittingRef.current) {
      return
    }
    submittingRef.current = true
    setError(null)
    setPending(true)
    try {
      const user = await verifyOtp({ challengeId, code: nextCode })
      if (user.role === 'student') {
        const dest = await postAuthStudentDestination(roleHome('student'))
        navigate(dest, { replace: true })
      } else if (
        state.from?.startsWith('/') &&
        !state.from.startsWith('//')
      ) {
        navigate(state.from, { replace: true })
      } else {
        navigate(roleHome(user.role), { replace: true })
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not verify that code. Try again.',
      )
      setCode('')
    } finally {
      setPending(false)
      submittingRef.current = false
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!challengeId) {
      setError('Sign-in challenge expired. Please log in again.')
      return
    }
    await submitCode(code)
  }

  async function onResend() {
    if (!challengeId) return
    setError(null)
    setPending(true)
    try {
      const next = await resendOtp(challengeId)
      startCountdown()
      setInfo(next.message)
      setCode('')
      navigate('.', {
        replace: true,
        state: {
          challengeId: next.challengeId,
          emailHint: next.emailHint,
          message: next.message,
          from: state.from,
        },
      })
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not resend the code. Log in again.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthFormLayout
      title="Enter verification code"
      description={`We sent a 4-digit code to ${emailHint}. First sign-in confirms your email for ${APP_CONFIG.name}.`}
      footer={
        <p>
          Wrong account?{' '}
          <Link to="/login" className="text-teal hover:underline">
            Back to log in
          </Link>
        </p>
      }
    >
      {!challengeId ? (
        <Alert variant="warning" title="Session expired">
          Start again from{' '}
          <Link to="/login" className="text-teal hover:underline">
            log in
          </Link>
          .
        </Alert>
      ) : (
        <form className="space-y-5" onSubmit={(e) => void onSubmit(e)}>
          {error ? (
            <Alert variant="danger" title="Verification failed">
              {error}
            </Alert>
          ) : null}
          {info ? (
            <Alert variant="info" title="Check your inbox">
              {info}
            </Alert>
          ) : null}
          <OtpInput
            value={code}
            onChange={setCode}
            onComplete={(value) => void submitCode(value)}
            disabled={pending}
            helperText="Paste or type the code from your email."
          />
          <Button
            type="submit"
            loading={pending}
            disabled={!canSubmit}
            className="w-full"
          >
            {pending ? 'Verifying…' : 'Verify and continue'}
          </Button>
          <button
            type="button"
            className="w-full text-sm font-semibold text-brand hover:underline disabled:text-ink-muted disabled:no-underline"
            disabled={pending || resendCountdown > 0}
            onClick={() => void onResend()}
          >
            {resendCountdown > 0
              ? `Resend code in ${resendCountdown}s`
              : 'Resend code'}
          </button>
        </form>
      )}
    </AuthFormLayout>
  )
}
