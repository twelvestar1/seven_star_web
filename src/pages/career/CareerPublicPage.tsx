import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { PremiumBadge } from '../../components/ui/PremiumBadge'
import { ProfileSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'

type PublicProject = {
  title: string
  field: string
  companyName: string
  rating: number | null
  reviewComment: {
    praise1: string
    improvement: string
    praise2: string
  } | null
}

type PublicProfile = {
  profile: {
    displayName: string
    username: string
    headline: string | null
    publicSlug: string
    isPremium?: boolean
  }
  projects: PublicProject[]
}

export function CareerPublicPage() {
  const { slug } = useParams()
  const [data, setData] = useState<PublicProfile | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    void (async () => {
      try {
        const res = await api<PublicProfile>(
          `/career/${encodeURIComponent(slug)}`,
        )
        setData(res)
        setError(null)
      } catch (err) {
        setData(null)
        setError(
          err instanceof ApiError
            ? err.message
            : 'This profile is not available.',
        )
      }
    })()
  }, [slug])

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        {error ? (
          <>
            <PageHeader
              title="Profile not found"
              description="This career page is private, suspended, or does not exist."
            />
            <Alert variant="warning" title="Unavailable" className="mt-6">
              {error}
            </Alert>
            <div className="mt-6">
              <Button to="/career" variant="secondary">
                Back to search
              </Button>
            </div>
          </>
        ) : !data ? (
          <ProfileSkeleton />
        ) : (
          <>
            <PageHeader
              title={data.profile.displayName}
              description={
                data.profile.headline ??
                `Public career profile · @${data.profile.username}`
              }
              actions={
                <Button variant="secondary" to="/career">
                  Search profiles
                </Button>
              }
            />
            <p className="mt-2 flex items-center gap-1 text-sm text-ink-muted">
              <span>@{data.profile.username}</span>
              {data.profile.isPremium ? <PremiumBadge size="sm" /> : null}
              {data.profile.headline ? (
                <>
                  {' '}
                  · Public career page
                </>
              ) : null}
            </p>

            <section className="mt-10">
              <h2 className="text-lg font-semibold text-ink">Projects</h2>
              {data.projects.length === 0 ? (
                <EmptyState
                  className="mt-4"
                  title="No published projects yet"
                  description="This student has not chosen projects to show publicly."
                />
              ) : (
                <ul className="mt-4 space-y-4">
                  {data.projects.map((p) => (
                    <li
                      key={`${p.companyName}-${p.title}`}
                      className="rounded-lg border border-line bg-surface p-4 md:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-ink">{p.title}</h3>
                          <p className="mt-1 text-sm text-ink-muted">
                            {p.companyName} · {p.field}
                          </p>
                        </div>
                        {p.rating != null ? (
                          <Chip tone="success">{p.rating}/10</Chip>
                        ) : null}
                      </div>
                      {p.reviewComment ? (
                        <p className="mt-3 text-sm text-ink-muted">
                          {p.reviewComment.praise1}{' '}
                          {p.reviewComment.improvement}{' '}
                          {p.reviewComment.praise2}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <p className="mt-10 text-xs text-ink-subtle">
              Profiles are opt-in and not intended for search-engine indexing.{' '}
              <Link to="/privacy" className="text-teal hover:underline">
                Privacy
              </Link>
            </p>
          </>
        )}
      </div>
    </PublicShell>
  )
}
