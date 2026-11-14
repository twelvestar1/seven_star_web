import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { cn } from '../../lib/cn'

type Resource = {
  id: string
  title: string
  description: string
  type: 'video' | 'document'
  category: string
  access: 'free' | 'premium'
  intro: string | null
  coverUrl: string | null
  tags: string[]
  url: string | null
  locked: boolean
}

type Mentor = {
  id: string
  name: string
  photoKey: string | null
  photoUrl?: string | null
  field: string
  bio: string
}

function LibraryShell({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  if (user) return <AppShell>{children}</AppShell>
  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {children}
      </div>
    </PublicShell>
  )
}

function categoryTone(category: string) {
  const key = category.toLowerCase()
  if (key.includes('design')) return 'text-warning'
  if (key.includes('tech') || key.includes('develop')) return 'text-info'
  if (key.includes('health') || key.includes('secure')) return 'text-teal'
  return 'text-brand'
}

function ResourceCard({ resource }: { resource: Resource }) {
  const blurb = resource.intro || resource.description
  const short =
    blurb.length > 110 ? `${blurb.slice(0, 107).trimEnd()}…` : blurb

  return (
    <li>
      <Link
        to={`/resources/${resource.id}`}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_1px_0_rgba(33,20,58,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-[0_16px_40px_rgba(33,20,58,0.08)]"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-paper">
          {resource.coverUrl ? (
            <img
              src={resource.coverUrl}
              alt=""
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-accent-subtle via-paper to-teal-subtle">
              <span className="font-display text-3xl font-semibold text-brand/40">
                12
              </span>
            </div>
          )}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <Chip
              tone={resource.access === 'free' ? 'success' : 'waiting'}
              className="bg-surface/95 backdrop-blur-sm"
            >
              {resource.access === 'free' ? 'Free' : 'Premium'}
            </Chip>
            {resource.locked ? (
              <Chip tone="neutral" className="bg-surface/95 backdrop-blur-sm">
                Locked
              </Chip>
            ) : null}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <p
            className={cn(
              'text-xs font-semibold uppercase tracking-wide',
              categoryTone(resource.category),
            )}
          >
            {resource.category}
          </p>
          <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-ink">
            {resource.title}
          </h3>
          <p className="mt-2 line-clamp-3 flex-1 text-sm text-ink-muted">
            {short}
          </p>
          {resource.tags?.length ? (
            <p className="mt-3 line-clamp-1 text-xs text-ink-subtle">
              {resource.tags.map((t) => `#${t}`).join(' ')}
            </p>
          ) : null}
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
            <span className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              {resource.type === 'video' ? 'Video' : 'Document'}
            </span>
            <span className="text-sm font-semibold text-brand group-hover:underline">
              View details
            </span>
          </div>
        </div>
      </Link>
    </li>
  )
}

export function ResourcesDashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [resources, setResources] = useState<Resource[]>([])
  const [mentors, setMentors] = useState<Mentor[]>([])
  const [fields, setFields] = useState<string[]>([])
  const [premium, setPremium] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'free' | 'premium'>('all')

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

  const visible = resources.filter((r) => {
    if (filter === 'all') return true
    return r.access === filter
  })

  return (
    <LibraryShell>
      <div className="animate-[fadeRise_450ms_ease-out]">
        <PageHeader
          title="Career library"
          description="Free and premium videos & documents — elegant learning paths with coaching when you need it."
          actions={
            !premium ? (
              <Button to="/billing">Subscribe for premium</Button>
            ) : (
              <Chip tone="success">Premium active</Chip>
            )
          }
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
            <div className="mt-8 flex flex-wrap items-center gap-2">
              {(
                [
                  ['all', 'All content'],
                  ['free', 'Free'],
                  ['premium', 'Premium'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={cn(
                    'rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors',
                    filter === value
                      ? 'border-brand/30 bg-accent-subtle text-brand'
                      : 'border-line bg-surface text-ink-muted hover:text-ink',
                  )}
                >
                  {label}
                </button>
              ))}
              {user?.role === 'student' ? (
                <div className="ml-auto flex flex-wrap gap-2">
                  <Button variant="secondary" to="/student/coaching">
                    Request coaching
                  </Button>
                </div>
              ) : null}
            </div>

            <section className="mt-6">
              {visible.length === 0 ? (
                <EmptyState
                  className="mt-4"
                  title="Nothing in this view yet"
                  description="Staff publish free and premium items from the admin Career content area."
                />
              ) : (
                <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {visible.map((r) => (
                    <ResourceCard key={r.id} resource={r} />
                  ))}
                </ul>
              )}
            </section>

            <section className="mt-12 rounded-xl border border-line bg-surface p-5 md:p-6">
              <h2 className="font-display text-xl font-semibold text-ink">
                Coaching & mentorship
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Request one-on-one coaching, or leave a lighter mentorship
                interest. 12 Star follows up by email outside the app.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {user?.role === 'student' ? (
                  <Button to="/student/coaching">Request 1:1 coaching</Button>
                ) : null}
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => void mentorshipInterest()}
                >
                  Mentorship interest
                </Button>
              </div>
            </section>

            <section className="mt-12">
              <h2 className="font-display text-xl font-semibold text-ink">
                Mentor gallery
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Accredited mentors across professional fields.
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
                          className="flex gap-3 rounded-xl border border-line bg-surface p-4 transition hover:border-brand/30"
                        >
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-line bg-paper">
                            {m.photoUrl ? (
                              <img
                                src={m.photoUrl}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-sm font-semibold text-brand">
                                {m.name.slice(0, 1)}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-ink">{m.name}</p>
                            <p className="mt-1 text-sm text-ink-muted">{m.bio}</p>
                          </div>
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
    </LibraryShell>
  )
}
