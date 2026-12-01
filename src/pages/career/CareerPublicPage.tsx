import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookmarkSimpleIcon } from '@phosphor-icons/react'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { useConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { PremiumBadge } from '../../components/ui/PremiumBadge'
import { ProfileSkeleton } from '../../components/ui/PageSkeletons'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'
import { useAuth } from '../../lib/auth'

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
    studentId?: string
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
  const { user } = useAuth()
  const [data, setData] = useState<PublicProfile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [watchlisted, setWatchlisted] = useState(false)
  const [canWatchlist, setCanWatchlist] = useState(false)
  const [watchlistBusy, setWatchlistBusy] = useState(false)
  const { ask, dialog: confirmDialog } = useConfirmDialog()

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

  useEffect(() => {
    const studentId = data?.profile.studentId
    if (!studentId || user?.role !== 'company') {
      setCanWatchlist(false)
      setWatchlisted(false)
      return
    }
    void (async () => {
      try {
        const res = await api<{ watchlist: { studentId: string }[] }>(
          '/company/watchlist',
        )
        setCanWatchlist(true)
        setWatchlisted(res.watchlist.some((w) => w.studentId === studentId))
      } catch {
        setCanWatchlist(false)
      }
    })()
  }, [data?.profile.studentId, user?.role])

  async function removeFromWatchlist(studentId: string) {
    setWatchlistBusy(true)
    try {
      await api(`/company/watchlist/${studentId}`, { method: 'DELETE' })
      setWatchlisted(false)
      toast.success('Removed from your watchlist.')
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not update watchlist.',
      )
    } finally {
      setWatchlistBusy(false)
    }
  }

  async function toggleWatchlist() {
    const studentId = data?.profile.studentId
    if (!studentId) return
    if (watchlisted) {
      ask({
        title: 'Remove from watchlist?',
        description: `Remove ${data.profile.displayName} from your company watchlist? Any private note you saved for this student will also be removed.`,
        confirmLabel: 'Remove',
        tone: 'danger',
        onConfirm: () => removeFromWatchlist(studentId),
      })
      return
    }
    setWatchlistBusy(true)
    try {
      await api('/company/watchlist', {
        method: 'POST',
        body: JSON.stringify({ studentId }),
      })
      setWatchlisted(true)
      toast.success('Added to your watchlist.')
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not update watchlist.',
      )
    } finally {
      setWatchlistBusy(false)
    }
  }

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
                <div className="flex flex-wrap gap-2">
                  {canWatchlist ? (
                    <Button
                      type="button"
                      variant={watchlisted ? 'secondary' : 'primary'}
                      className={
                        watchlisted
                          ? 'hover:border-danger/40 hover:text-danger'
                          : undefined
                      }
                      disabled={watchlistBusy}
                      onClick={() => void toggleWatchlist()}
                    >
                      <BookmarkSimpleIcon
                        className="h-4 w-4 shrink-0"
                        weight={watchlisted ? 'fill' : 'regular'}
                      />
                      {watchlisted
                        ? 'Remove from watchlist'
                        : 'Add to watchlist'}
                    </Button>
                  ) : null}
                  <Button variant="secondary" to="/career">
                    Search profiles
                  </Button>
                </div>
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
      {confirmDialog}
    </PublicShell>
  )
}
