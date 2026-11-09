import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { ApiError } from '../../lib/api'
import { GuestOnly, useAuth } from '../../lib/auth'
import { roleHome, type RegisterRole } from '../../lib/roles'
import { cn } from '../../lib/cn'
import { AuthFormLayout } from './AuthFormLayout'

const ROLES: { id: RegisterRole; label: string; hint: string }[] = [
  { id: 'student', label: 'Student', hint: 'Ages 16–18 discovering careers' },
  { id: 'parent', label: 'Parent', hint: 'Approve participation for your child' },
  { id: 'company', label: 'Company', hint: 'Post projects and review work' },
]

export function RegisterPage() {
  return (
    <GuestOnly>
      <RegisterForm />
    </GuestOnly>
  )
}

function RegisterForm() {
  const [params] = useSearchParams()
  const initialRole = (params.get('role') as RegisterRole | null) ?? 'student'
  const inviteToken = params.get('invite') ?? undefined
  const [role, setRole] = useState<RegisterRole>(
    inviteToken
      ? 'parent'
      : ROLES.some((r) => r.id === initialRole)
        ? initialRole
        : 'student',
  )
  const { register } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const roleHint = useMemo(
    () => ROLES.find((r) => r.id === role)?.hint ?? '',
    [role],
  )

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setPending(true)
    const fd = new FormData(e.currentTarget)
    try {
      const user = await register({
        role,
        username: String(fd.get('username') ?? ''),
        email: String(fd.get('email') ?? ''),
        password: String(fd.get('password') ?? ''),
        displayName: String(fd.get('displayName') ?? '') || undefined,
        dateOfBirth: String(fd.get('dateOfBirth') ?? '') || undefined,
        major: String(fd.get('major') ?? '') || undefined,
        strengths: String(fd.get('strengths') ?? '') || undefined,
        lastCreativeProject:
          String(fd.get('lastCreativeProject') ?? '') || undefined,
        parentEmail: String(fd.get('parentEmail') ?? '') || undefined,
        declaredAdult: fd.get('declaredAdult') === 'on',
        inviteToken,
        companyName: String(fd.get('companyName') ?? '') || undefined,
        website: String(fd.get('website') ?? '') || undefined,
        details: String(fd.get('details') ?? '') || undefined,
      })
      navigate(roleHome(user.role), { replace: true })
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Registration failed. Try a different username or email.'
      setError(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthFormLayout
      title="Create account"
      description="Choose your role, then complete your details."
      footer={
        <p>
          Already registered?{' '}
          <Link to="/login" className="text-teal hover:underline">
            Log in
          </Link>
        </p>
      }
    >
      <div
        className="flex gap-1 rounded-lg border border-line bg-paper p-1"
        role="tablist"
        aria-label="Account role"
      >
        {ROLES.map((r) => (
          <button
            key={r.id}
            type="button"
            role="tab"
            aria-selected={role === r.id}
            className={cn(
              'flex-1 rounded-md px-2 py-2 text-sm font-semibold transition-colors',
              role === r.id
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink',
            )}
            onClick={() => setRole(r.id)}
          >
            {r.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm text-ink-muted">{roleHint}</p>

      <form className="mt-6 space-y-4" onSubmit={(e) => void onSubmit(e)}>
        {error ? (
          <Alert variant="danger" title="Registration failed">
            {error}
          </Alert>
        ) : null}
        <Input label="Username" name="username" autoComplete="username" required />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          helperText="At least 8 characters."
        />

        {role === 'student' ? (
          <>
            <Input label="Display name" name="displayName" required />
            <Input
              label="Date of birth"
              name="dateOfBirth"
              type="date"
              required
              helperText="Must be aged 16–18 (self-declared)."
            />
            <Input label="Current major / focus" name="major" />
            <Textarea label="Key strengths" name="strengths" rows={3} />
            <Textarea
              label="Last creative project"
              name="lastCreativeProject"
              rows={3}
            />
            <Input
              label="Parent/guardian email (if under 18)"
              name="parentEmail"
              type="email"
              helperText="Used for invite and project approval."
            />
          </>
        ) : null}

        {role === 'parent' ? (
          <>
            {inviteToken ? (
              <Alert variant="info" title="Invite link detected">
                You are joining via a student invite. Use the invited email
                address.
              </Alert>
            ) : null}
            <label className="flex items-start gap-3 text-sm text-ink">
              <input
                type="checkbox"
                name="declaredAdult"
                className="mt-1"
                required
              />
              <span>I confirm I am 18 or over (parent/guardian).</span>
            </label>
          </>
        ) : null}

        {role === 'company' ? (
          <>
            <Input label="Company name" name="companyName" required />
            <Input label="Website" name="website" type="url" />
            <Textarea label="About the company" name="details" rows={4} />
          </>
        ) : null}

        <p className="text-sm text-ink-muted">
          By registering you agree to our{' '}
          <Link to="/terms" className="text-teal hover:underline">
            terms
          </Link>{' '}
          and{' '}
          <Link to="/privacy" className="text-teal hover:underline">
            privacy policy
          </Link>
          .
        </p>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthFormLayout>
  )
}
