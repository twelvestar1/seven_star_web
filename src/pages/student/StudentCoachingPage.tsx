import { useState, type FormEvent } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'

const FIELDS = [
  'Technology/AI',
  'Medicine & Health',
  'Engineering',
  'Business & Finance',
  'Creative Arts & Media',
  'Law & Public Policy',
  'Education & Social Impact',
  'Other',
]

export function StudentCoachingPage() {
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    setPending(true)
    setError(null)
    try {
      const res = await api<{ next: string }>('/student/coaching-request', {
        method: 'POST',
        body: JSON.stringify({
          field: String(fd.get('field') ?? '').trim(),
          goals: String(fd.get('goals') ?? '').trim(),
          preferredContact:
            String(fd.get('preferredContact') ?? '').trim() || undefined,
          availability:
            String(fd.get('availability') ?? '').trim() || undefined,
        }),
      })
      setDone(res.next)
      toast.success(res.next)
      form.reset()
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not send coaching request.'
      setError(message)
      toast.error(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="One-on-one coaching"
        description="Request personal coaching. 12 Star Learning follows up by email — scheduling happens outside the app."
        actions={
          <Button variant="tertiary" to="/resources">
            Career resources
          </Button>
        }
      />

      {error ? (
        <Alert variant="danger" title="Could not send" className="mt-6">
          {error}
        </Alert>
      ) : null}
      {done ? (
        <Alert variant="success" title="Request received" className="mt-6">
          {done}
        </Alert>
      ) : null}

      <form
        onSubmit={onSubmit}
        className="mt-8 max-w-xl space-y-4 rounded-xl border border-line bg-surface p-5 md:p-6 animate-[fadeRise_450ms_ease-out]"
      >
        <Select
          name="field"
          label="Focus area"
          required
          options={FIELDS.map((f) => ({ value: f, label: f }))}
        />
        <label className="block space-y-1.5 text-sm">
          <span className="font-semibold text-ink">
            What do you want help with?
          </span>
          <p className="text-ink-muted">
            Goals, challenges, or topics for a coaching conversation (min 10
            characters).
          </p>
          <textarea
            name="goals"
            required
            minLength={10}
            rows={5}
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-ink"
            placeholder="e.g. Building a portfolio for design school, interview prep…"
          />
        </label>
        <Input
          name="availability"
          label="Availability (optional)"
          helperText="Rough times you’re free — the team will confirm by email."
        />
        <Input
          name="preferredContact"
          label="Preferred email (optional)"
          type="email"
          helperText="Defaults to your account email."
        />
        <p className="text-sm text-ink-muted">
          No payment is taken here. Staff see your request on the admin dashboard
          and reply by email.
        </p>
        <Button type="submit" loading={pending}>
          Send coaching request
        </Button>
      </form>
    </AppShell>
  )
}
