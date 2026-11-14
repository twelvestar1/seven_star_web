import { useMemo, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ApiError } from '../../lib/api'
import { GuestOnly, useAuth } from '../../lib/auth'
import { APP_CONFIG } from '../../config/app'
import { AuthFormLayout } from './AuthFormLayout'

type OtpLocationState = {
  challengeId?: string
  emailHint?: string
  message?: string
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

  const canSubmit = useMemo(
    () => challengeId.length > 0 && /^\d{4}$/.test(code.trim()),
    [challengeId, code],
  )

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!challengeId) {
      setError('Sign-in challenge expired. Please log in again.')
      return
    }
    setError(null)
    setPending(true)
    try {
      const user = await verifyOtp({ challengeId, code: code.trim() })
      const home =
        user.role === 'parent'
          ? '/parent'
          : user.role === 'company'
            ? '/company'
            : '/student'
      navigate(home, { replace: true })
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not verify that code. Try again.',
      )
    } finally {
      setPending(false)
    }
  }

  async function onResend() {
    if (!challengeId) return
    setError(null)
    setPending(true)
    try {
      const next = await resendOtp(challengeId)
      setInfo(next.message)
      navigate('.', {
        replace: true,
        state: {
          challengeId: next.challengeId,
          emailHint: next.emailHint,
          message: next.message,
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
        <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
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
          <Input
            label="4-digit code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            required
            value={code}
            onChange={(e) =>
              setCode(e.target.value.replace(/\D/g, '').slice(0, 4))
            }
            helperText="Digits only."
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
            className="w-full text-sm font-semibold text-brand hover:underline"
            disabled={pending}
            onClick={() => void onResend()}
          >
            Resend code
          </button>
        </form>
      )}
    </AuthFormLayout>
  )
}
