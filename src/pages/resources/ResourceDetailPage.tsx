import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { Input } from '../../components/ui/Input'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'
import { useAuth } from '../../lib/auth'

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

function LibraryShell({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  if (user) return <AppShell>{children}</AppShell>
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        {children}
      </div>
    </PublicShell>
  )
}

export function ResourceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [resource, setResource] = useState<Resource | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (!id) return
    void (async () => {
      try {
        const data = await api<{ resource: Resource }>(`/resources/${id}`)
        setResource(data.resource)
        setError(null)
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          navigate('/resources/register', { replace: true })
          return
        }
        setError(
          err instanceof ApiError ? err.message : 'Resource not available.',
        )
      }
    })()
  }, [id, navigate])

  async function requestInfo(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!id) return
    setPending(true)
    setFlash(null)
    const fd = new FormData(e.currentTarget)
    try {
      const res = await api<{ next: string }>(`/resources/${id}/info-request`, {
        method: 'POST',
        body: JSON.stringify({
          email: String(fd.get('email') ?? '') || undefined,
        }),
      })
      setFlash(res.next)
      toast.success(res.next)
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not send information request.'
      setError(message)
      toast.error(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <LibraryShell>
      <div className={user ? 'mx-auto max-w-3xl animate-[fadeRise_450ms_ease-out]' : 'animate-[fadeRise_450ms_ease-out]'}>
        <Button variant="tertiary" to="/resources" className="!px-0">
          ← Back to library
        </Button>

        {error ? (
          <Alert variant="danger" title="Unavailable" className="mt-6">
            {error}
          </Alert>
        ) : null}
        {flash ? (
          <Alert variant="success" title="Request sent" className="mt-6">
            {flash}
          </Alert>
        ) : null}

        {!resource && !error ? (
          <p className="mt-8 text-ink-muted">Loading…</p>
        ) : null}

        {resource ? (
          <article className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_0_rgba(33,20,58,0.04)]">
            <div className="relative aspect-[21/9] max-h-72 overflow-hidden bg-paper">
              {resource.coverUrl ? (
                <img
                  src={resource.coverUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-accent-subtle via-paper to-teal-subtle">
                  <span className="font-display text-5xl font-semibold text-brand/35">
                    12
                  </span>
                </div>
              )}
            </div>

            <div className="p-5 md:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Chip
                  tone={resource.access === 'free' ? 'success' : 'waiting'}
                >
                  {resource.access === 'free' ? 'Free' : 'Premium'}
                </Chip>
                <Chip tone="neutral">
                  {resource.type === 'video' ? 'Video' : 'Document'}
                </Chip>
                <span className="text-sm font-medium text-ink-muted">
                  {resource.category}
                </span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
                {resource.title}
              </h1>

              {resource.intro ? (
                <p className="mt-3 text-lg text-ink-muted">{resource.intro}</p>
              ) : null}

              {resource.tags?.length ? (
                <p className="mt-4 flex flex-wrap gap-2 text-sm text-brand">
                  {resource.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-accent-subtle px-2 py-0.5 font-medium"
                    >
                      #{t}
                    </span>
                  ))}
                </p>
              ) : null}

              <div className="mt-6 whitespace-pre-wrap text-base leading-relaxed text-ink">
                {resource.description}
              </div>

              {!resource.locked && resource.url ? (
                <div className="mt-8 space-y-4">
                  {resource.type === 'video' ? (
                    <div className="aspect-video overflow-hidden rounded-xl border border-line bg-ink/5">
                      <iframe
                        title={resource.title}
                        src={resource.url}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-5 text-base font-semibold text-white hover:bg-accent-hover"
                    >
                      Open document
                    </a>
                  )}
                </div>
              ) : (
                <div className="mt-8 space-y-4 rounded-xl border border-line bg-paper/70 p-5">
                  <Alert variant="info" title="Premium content">
                    Full access needs an active student premium subscription.
                    You can still ask for more information by email.
                  </Alert>
                  <div className="flex flex-wrap gap-3">
                    <Button to="/billing">Subscribe</Button>
                    {user?.role === 'student' ? (
                      <Button variant="secondary" to="/student/coaching">
                        Ask about coaching
                      </Button>
                    ) : null}
                  </div>
                  <form
                    className="space-y-3 border-t border-line pt-4"
                    onSubmit={(e) => void requestInfo(e)}
                  >
                    <Input
                      label="Email for information"
                      name="email"
                      type="email"
                      helperText="Leave blank to use your registered email."
                    />
                    <Button type="submit" loading={pending}>
                      {pending ? 'Sending…' : 'Email me more information'}
                    </Button>
                  </form>
                  <p className="text-sm text-ink-muted">
                    <Link
                      to="/resources"
                      className="font-medium text-brand hover:underline"
                    >
                      Back to library
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </article>
        ) : null}
      </div>
    </LibraryShell>
  )
}
