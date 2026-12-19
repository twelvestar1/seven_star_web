import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { BuildingsIcon } from '@phosphor-icons/react/Buildings'
import { StudentIcon } from '@phosphor-icons/react/Student'
import { UsersThreeIcon } from '@phosphor-icons/react/UsersThree'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { DateField } from '../../components/ui/DateField'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { todayIsoDate } from '../../lib/dates'
import { ApiError } from '../../lib/api'
import { GuestOnly, isOtpLoginResult, useAuth } from '../../lib/auth'
import {
  collectErrors,
  emailField,
  firstFieldKey,
  focusField,
  hasFieldErrors,
  optionalEmail,
  optionalUrl,
  passwordField,
  required,
  usernameField,
  type FieldErrors,
} from '../../lib/formValidation'
import { roleHome, type RegisterRole } from '../../lib/roles'
import { cn } from '../../lib/cn'
import {
  postAuthStudentDestination,
  savePendingProject,
  saveSurveySession,
} from '../../lib/surveySession'
import { AuthFormLayout } from './AuthFormLayout'

const ROLES: {
  id: RegisterRole
  label: string
  hint: string
  Icon: typeof StudentIcon
}[] = [
  {
    id: 'student',
    label: 'Student',
    hint: 'Ages 14–21 discovering careers',
    Icon: StudentIcon,
  },
  {
    id: 'parent',
    label: 'Parent',
    hint: 'Approve participation for your child',
    Icon: UsersThreeIcon,
  },
  {
    id: 'company',
    label: 'Company',
    hint: 'Post projects and review work',
    Icon: BuildingsIcon,
  },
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
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [pending, setPending] = useState(false)

  useEffect(() => {
    const survey = params.get('survey')
    const project = params.get('project')
    if (survey) saveSurveySession(survey)
    if (project) savePendingProject(project)
  }, [params])

  const roleHint = useMemo(
    () => ROLES.find((r) => r.id === role)?.hint ?? '',
    [role],
  )

  function clearField(name: string) {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  function validate(fd: FormData): FieldErrors {
    const checks: Array<[string, string | undefined]> = [
      ['username', usernameField(String(fd.get('username') ?? ''))],
      ['email', emailField(String(fd.get('email') ?? ''))],
      ['password', passwordField(String(fd.get('password') ?? ''))],
    ]

    if (role === 'student') {
      checks.push(
        ['displayName', required(String(fd.get('displayName') ?? ''))],
        ['dateOfBirth', required(String(fd.get('dateOfBirth') ?? ''), 'Enter your date of birth.')],
        [
          'parentEmail',
          optionalEmail(String(fd.get('parentEmail') ?? '')),
        ],
      )
    }

    if (role === 'parent') {
      if (fd.get('declaredAdult') !== 'on') {
        checks.push([
          'declaredAdult',
          'Confirm that you are 18 or over to continue.',
        ])
      }
    }

    if (role === 'company') {
      checks.push(
        ['companyName', required(String(fd.get('companyName') ?? ''))],
        ['website', optionalUrl(String(fd.get('website') ?? ''))],
      )
    }

    if (fd.get('acceptedTerms') !== 'on') {
      checks.push([
        'acceptedTerms',
        'You must accept the terms and privacy policy to register.',
      ])
    }

    return collectErrors(checks)
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormError(null)
    const fd = new FormData(e.currentTarget)
    const nextErrors = validate(fd)
    setFieldErrors(nextErrors)
    if (hasFieldErrors(nextErrors)) {
      const key = firstFieldKey(nextErrors)
      if (key) focusField(key)
      return
    }

    setPending(true)
    try {
      const result = await register({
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
        acceptedTerms: fd.get('acceptedTerms') === 'on',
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
      if (result.role === 'student') {
        const dest = await postAuthStudentDestination(roleHome('student'))
        navigate(dest, { replace: true })
      } else {
        navigate(roleHome(result.role), { replace: true })
      }
    } catch (err) {
      if (err instanceof ApiError && err.hasFieldErrors) {
        const isConflict = err.status === 409
        setFieldErrors(err.fields)
        const key = firstFieldKey(err.fields)
        if (key) focusField(key)
        const message = isConflict
          ? 'An account with that username or email already exists. Try logging in instead.'
          : Object.keys(err.fields).length > 1
            ? 'Please fix the highlighted fields.'
            : err.message
        setFormError(message)
        toast.error(message)
      } else {
        const message =
          err instanceof ApiError
            ? err.message
            : 'Registration failed. Please try again.'
        setFormError(message)
        toast.error(message)
      }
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
        className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-paper p-1"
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
              'flex flex-col items-center gap-1 rounded-lg px-1.5 py-2.5 text-sm font-semibold transition-colors',
              role === r.id
                ? 'bg-surface text-brand shadow-sm'
                : 'text-ink-muted hover:text-ink',
            )}
            onClick={() => {
              setRole(r.id)
              setFieldErrors({})
              setFormError(null)
            }}
          >
            <r.Icon
              size={20}
              weight={role === r.id ? 'fill' : 'regular'}
              aria-hidden="true"
            />
            <span>{r.label}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm text-ink-muted">{roleHint}</p>

      <form
        className="mt-6 space-y-4"
        noValidate
        onSubmit={(e) => void onSubmit(e)}
      >
        <Input
          label="Username"
          name="username"
          autoComplete="username"
          required
          placeholder="e.g. jane_doe"
          helperText="Your unique handle — letters, numbers and underscores."
          error={fieldErrors.username}
          onChange={() => clearField('username')}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          error={fieldErrors.email}
          onChange={() => clearField('email')}
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="••••••••"
          helperText="At least 8 characters."
          error={fieldErrors.password}
          onChange={() => clearField('password')}
        />

        {role === 'student' ? (
          <>
            <Input
              label="Display name"
              name="displayName"
              required
              placeholder="e.g. Jane Doe"
              helperText="The name shown on your profile and projects."
              error={fieldErrors.displayName}
              onChange={() => clearField('displayName')}
            />
            <DateField
              label="Date of birth"
              name="dateOfBirth"
              required
              tip="Self-declared age. Under-18 students need a parent email."
              description="Students must be aged 14–21."
              disallowPast={false}
              max={todayIsoDate()}
              initialMonth={`${Number(todayIsoDate().slice(0, 4)) - 16}-01-01`}
              error={fieldErrors.dateOfBirth}
              onChange={() => clearField('dateOfBirth')}
            />
            <Input
              label="Current major / focus (optional)"
              name="major"
              placeholder="e.g. Computer Science, Graphic Design"
              helperText="What you're studying or most interested in."
            />
            <Textarea
              label="Key strengths (optional)"
              name="strengths"
              rows={3}
              placeholder="e.g. Problem-solving, Video editing, Public speaking"
              helperText="List 2–5 skills you're proud of — these help match you with projects."
            />
            <Textarea
              label="Most celebrated skill or project (optional)"
              name="lastCreativeProject"
              rows={3}
              placeholder="e.g. Built a portfolio website for my school club"
              helperText="A skill or project you're proud of — school work, personal projects, volunteering."
            />
            <Input
              label="Parent/guardian email (optional)"
              name="parentEmail"
              type="email"
              placeholder="parent@example.com"
              helperText="Required if you're under 18. We'll send them an invite to approve your activity."
              error={fieldErrors.parentEmail}
              onChange={() => clearField('parentEmail')}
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
            <div className="space-y-1.5">
              <label className="flex items-start gap-3 text-sm text-ink">
                <input
                  type="checkbox"
                  name="declaredAdult"
                  className="mt-1"
                  aria-invalid={fieldErrors.declaredAdult ? true : undefined}
                  onChange={() => clearField('declaredAdult')}
                />
                <span>I confirm I am 18 or over (parent/guardian).</span>
              </label>
              {fieldErrors.declaredAdult ? (
                <p className="text-sm text-danger" role="alert">
                  {fieldErrors.declaredAdult}
                </p>
              ) : null}
            </div>
          </>
        ) : null}

        {role === 'company' ? (
          <>
            <Input
              label="Company name"
              name="companyName"
              required
              placeholder="e.g. Acme Studios"
              error={fieldErrors.companyName}
              onChange={() => clearField('companyName')}
            />
            <Input
              label="Website (optional)"
              name="website"
              type="url"
              placeholder="https://example.com"
              error={fieldErrors.website}
              onChange={() => clearField('website')}
            />
            <Textarea
              label="About the company (optional)"
              name="details"
              rows={4}
              placeholder="What does your company do? What kind of projects will you post?"
              helperText="Helps students understand who they'd be working with."
            />
          </>
        ) : null}

        {formError ? (
          <Alert variant="danger" title="Registration failed">
            {formError}
          </Alert>
        ) : null}
        <div className="space-y-1.5">
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              name="acceptedTerms"
              className="mt-1"
              aria-invalid={fieldErrors.acceptedTerms ? true : undefined}
              onChange={() => clearField('acceptedTerms')}
            />
            <span>
              By registering you agree to our{' '}
              <Link to="/terms" className="text-teal hover:underline" target="_blank">
                terms
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="text-teal hover:underline" target="_blank">
                privacy policy
              </Link>
              .
            </span>
          </label>
          {fieldErrors.acceptedTerms ? (
            <p className="text-sm text-danger" role="alert">
              {fieldErrors.acceptedTerms}
            </p>
          ) : null}
        </div>
        <Button type="submit" loading={pending} className="w-full">
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthFormLayout>
  )
}
