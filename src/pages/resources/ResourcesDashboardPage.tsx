import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'

type Resource = {
  id: string
  title: string
  description: string
  type: 'video' | 'document'
  category: string
  access: 'free' | 'premium'
  intro: string | null
  url: string | null
  locked: boolean
}

type Mentor = {
  id: string
  name: string
  photoKey: string | null
  field: string
  bio: string
}

export function ResourcesDashboardPage() {
  const navigate = useNavigate()
  const [resources, setResources] = useState<Resource[]>([])
  const [mentors, setMentors] = useState<Mentor[]>([])
  const [fields, setFields] = useState<string[]>([])
  const [premium, setPremium] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const session = await api<{ registered: boolean }>('/resources/session')
      if (!session.registered) {
        navigate('/resources/register', { replace: true })
        return
      }
      const [res, ment] = await Promise.all([
        api<{ resources: Resource[]; premium: boolean }>('/resources'),
        api<{ mentors: Mentor[]; fields: string[] }>('/mentors'),
      ])
      setResources(res.resources)
      setPremium(res.premium)
      setMentors(ment.mentors)
      setFields(ment.fields)
      setError(null)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        navigate('/resources/register', { replace: true })
        return
      }
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not load career resources.',
      )
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    void load()
  }, [load])

  async function mentorshipInterest() {
    setFlash(null)
    try {
      const res = await api<{ next: string }>('/mentorship-interest', {
        method: 'POST',
        body: JSON.stringify({}),
      })
      setFlash(res.next)
      toast.success(res.next)
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not save mentorship interest.'
      setError(message)
      toast.error(message)
    }
  }

  const free = resources.filter((r) => r.access === 'free')
  const paid = resources.filter((r) => r.access === 'premium')

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <PageHeader
          title="Career resources"
          description="Free videos and documents, paid intros, mentor gallery, and mentorship interest — no in-app mentorship payment."
        />

        {error ? (
          <Alert variant="danger" title="Something went wrong" className="mt-6">
            {error}
          </Alert>
        ) : null}
        {flash ? (
          <Alert variant="success" title="Saved" className="mt-6">
            {flash}
          </Alert>
        ) : null}

        {loading ? (
          <p className="mt-8 text-ink-muted">Loading library…</p>
        ) : (
          <>
            <section className="mt-10">
              <h2 className="text-lg font-semibold text-ink">Free library</h2>
              {free.length === 0 ? (
                <EmptyState
                  className="mt-4"
                  title="No free resources yet"
                  description="Check back soon — staff publish videos and documents here."
                />
              ) : (
                <ul className="mt-4 space-y-3">
                  {free.map((r) => (
                    <li key={r.id}>
                      <Link
                        to={`/resources/${r.id}`}
                        className="block rounded-lg border border-line bg-surface p-4 transition-colors hover:border-brand/40 hover:bg-accent-subtle"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="font-semibold text-ink">{r.title}</h3>
                          <Chip tone="success">
                            {r.type === 'video' ? 'Video' : 'Document'}
                          </Chip>
                        </div>
                        <p className="mt-1 text-sm text-ink-muted">
                          {r.category} · {r.description}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="mt-10">
              <h2 className="text-lg font-semibold text-ink">Paid resources</h2>
              <p className="mt-1 text-sm text-ink-muted">
                {premium
                  ? 'Your premium entitlement is active.'
                  : 'Premium unlocks full access. You can still request more information by email.'}
              </p>
              {paid.length === 0 ? (
                <EmptyState
                  className="mt-4"
                  title="No paid resources listed"
                  description="When published, intros appear here."
                />
              ) : (
                <ul className="mt-4 space-y-3">
                  {paid.map((r) => (
                    <li key={r.id}>
                      <Link
                        to={`/resources/${r.id}`}
                        className="block rounded-lg border border-line bg-surface p-4 transition-colors hover:border-brand/40 hover:bg-accent-subtle"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="font-semibold text-ink">{r.title}</h3>
                          <Chip tone={r.locked ? 'waiting' : 'success'}>
                            {r.locked ? 'Info / premium' : 'Unlocked'}
                          </Chip>
                        </div>
                        <p className="mt-1 text-sm text-ink-muted">
                          {r.intro ?? r.description}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="mt-10">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-ink">
                    Mentorship interest
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Record interest — 12 Star Learning follows up by email.
                  </p>
                </div>
                <Button type="button" onClick={() => void mentorshipInterest()}>
                  I&apos;m interested
                </Button>
              </div>
            </section>

            <section className="mt-10">
              <h2 className="text-lg font-semibold text-ink">Mentor gallery</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Accredited mentors across seven professional fields.
              </p>
              {fields.map((field) => {
                const list = mentors.filter((m) => m.field === field)
                if (list.length === 0) return null
                return (
                  <div key={field} className="mt-6">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-brand">
                      {field}
                    </h3>
                    <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                      {list.map((m) => (
                        <li
                          key={m.id}
                          className="rounded-lg border border-line bg-surface p-4"
                        >
                          <p className="font-semibold text-ink">{m.name}</p>
                          <p className="mt-2 text-sm text-ink-muted">{m.bio}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
              {mentors.length === 0 ? (
                <EmptyState
                  className="mt-4"
                  title="Mentor gallery coming soon"
                  description="Staff add mentor profiles from the admin area."
                />
              ) : null}
            </section>
          </>
        )}
      </div>
    </PublicShell>
  )
}
