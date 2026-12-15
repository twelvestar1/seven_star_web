import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
import { Textarea } from '../../components/ui/Textarea'
import { ApiError, api } from '../../lib/api'

export function ResourcesRegisterPage() {
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    void (async () => {
      try {
        const session = await api<{ registered: boolean }>('/resources/session')
        if (session.registered) {
          navigate('/resources', { replace: true })
          return
        }
      } catch {
        // stay on form
      } finally {
        setChecking(false)
      }
    })()
  }, [navigate])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setPending(true)
    const fd = new FormData(e.currentTarget)
    try {
      await api('/resources/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: String(fd.get('fullName') ?? ''),
          email: String(fd.get('email') ?? ''),
          phone: String(fd.get('phone') ?? ''),
          interest: String(fd.get('interest') ?? ''),
          age: Number(fd.get('age')),
          audience: String(fd.get('audience') ?? 'student'),
          willingToPay: fd.get('willingToPay') === 'yes',
        }),
      })
      navigate('/resources')
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not complete registration. Try again.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-lg px-4 py-8 sm:px-6 sm:py-12">
        <PageHeader
          title="Free career resources"
          description="Register once to watch free videos, explore the Career Guide, and ask about paid content. Mentorship is lead capture only — no in-app booking or payment."
        />

        {checking ? (
          <p className="mt-8 text-ink-muted">Checking access…</p>
        ) : (
          <form
            className="mt-8 space-y-4 rounded-2xl border border-line bg-surface p-5 sm:p-8"
            noValidate
            onSubmit={(e) => void onSubmit(e)}
          >
            {error ? (
              <Alert variant="danger" title="Registration failed">
                {error}
              </Alert>
            ) : null}

            <Input label="Full name" name="fullName" required autoComplete="name" />
            <Input
              label="Email"
              name="email"
              type="email"
              required
              autoComplete="email"
            />
            <Input
              label="Phone (optional)"
              name="phone"
              type="tel"
              autoComplete="tel"
              helperText="Optional — we keep minors' data minimal."
            />
            <Input
              label="Age"
              name="age"
              type="number"
              required
              min={13}
              max={120}
            />
            <Select
              label="I am a"
              name="audience"
              required
              options={[
                { value: 'student', label: 'Student' },
                { value: 'parent', label: 'Parent / guardian' },
                { value: 'other', label: 'Other' },
              ]}
            />
            <Textarea
              label="What are you interested in?"
              name="interest"
              required
              rows={3}
              placeholder="e.g. Technology careers, interview prep…"
            />
            <Select
              label="Open to paid resources later?"
              name="willingToPay"
              required
              options={[
                { value: 'no', label: 'Not right now' },
                { value: 'yes', label: 'Yes, maybe' },
              ]}
            />

            <Button type="submit" loading={pending} className="w-full">
              {pending ? 'Saving…' : 'Open free resources'}
            </Button>
            <p className="text-center text-sm text-ink-muted">
              Already have a 12 Star account?{' '}
              <Link to="/login" className="font-semibold text-teal hover:underline">
                Log in
              </Link>{' '}
              — students and parents can open the library without this form.
            </p>
          </form>
        )}
      </div>
    </PublicShell>
  )
}
