import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { Input } from '../../components/ui/Input'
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

export function ResourceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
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
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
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
          <>
            <PageHeader
              className="mt-4"
              title={resource.title}
              description={resource.intro ?? resource.description}
              actions={
                <Chip tone={resource.access === 'free' ? 'success' : 'waiting'}>
                  {resource.access === 'free' ? 'Free' : 'Premium'}
                </Chip>
              }
            />
            <p className="mt-2 text-sm text-ink-muted">
              {resource.category} ·{' '}
              {resource.type === 'video' ? 'Video' : 'Document'}
            </p>

            {!resource.locked && resource.url ? (
              <div className="mt-8 space-y-4">
                {resource.type === 'video' ? (
                  <div className="aspect-video overflow-hidden rounded-lg border border-line bg-ink/5">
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
              <div className="mt-8 space-y-4 rounded-lg border border-line bg-surface p-5">
                <Alert variant="info" title="Premium content">
                  Full access needs an active premium subscription (Stripe —
                  coming next). You can still ask for more information by email.
                </Alert>
                <form
                  className="space-y-3"
                  onSubmit={(e) => void requestInfo(e)}
                >
                  <Input
                    label="Email for information"
                    name="email"
                    type="email"
                    helperText="Leave blank to use the email from your resources registration."
                  />
                  <Button type="submit" loading={pending}>
                    {pending ? 'Sending…' : 'Email me more information'}
                  </Button>
                </form>
                <p className="text-sm text-ink-muted">
                  Prefer the full library?{' '}
                  <Link to="/resources" className="text-teal hover:underline">
                    Back to resources
                  </Link>
                </p>
              </div>
            )}
          </>
        ) : null}
      </div>
    </PublicShell>
  )
}
