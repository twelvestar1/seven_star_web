import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookmarkSimpleIcon } from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { PremiumBadge } from '../../components/ui/PremiumBadge'
import { Select } from '../../components/ui/Select'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'
import { cn } from '../../lib/cn'

type TalentRow = {
  studentId: string
  username: string
  displayName: string
  headline: string | null
  major: string | null
  strengths: string | null
  publicSlug: string
  path: string
  pictureUrl: string | null
  isPremium: boolean
  completedProjects: number
  avgRating: number | null
  isWatchlisted: boolean
  watchlistNote: string | null
  watchlistedAt: string | null
}

type GateState =
  | { kind: 'ok' }
  | { kind: 'unverified'; message: string }
  | { kind: 'unsubscribed'; message: string }
  | { kind: 'error'; message: string }

const RATING_FILTERS = [
  { value: '', label: 'Any rating' },
  { value: '7', label: '7+ average' },
  { value: '8', label: '8+ average' },
  { value: '9', label: '9+ average' },
]

export function CompanyTalentPage() {
  const [tab, setTab] = useState<'browse' | 'watchlist'>('browse')
  const [query, setQuery] = useState('')
  const [minRating, setMinRating] = useState('')
  const [talents, setTalents] = useState<TalentRow[]>([])
  const [watchlistCount, setWatchlistCount] = useState(0)
  const [gate, setGate] = useState<GateState>({ kind: 'ok' })
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({})
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (query.trim()) params.set('q', query.trim())
      if (minRating) params.set('minRating', minRating)
      if (tab === 'watchlist') params.set('watchlisted', '1')

      const [listRes, wlRes] = await Promise.all([
        api<{ talents: TalentRow[] }>(
          `/company/talents${params.toString() ? `?${params.toString()}` : ''}`,
        ),
        api<{ watchlist: TalentRow[] }>('/company/watchlist'),
      ])
      setTalents(listRes.talents)
      setWatchlistCount(wlRes.watchlist.length)
      setGate({ kind: 'ok' })
    } catch (err) {
      if (err instanceof ApiError && err.code === 'COMPANY_NOT_VERIFIED') {
        setGate({ kind: 'unverified', message: err.message })
      } else if (
        err instanceof ApiError &&
        err.code === 'COMPANY_SUBSCRIPTION_REQUIRED'
      ) {
        setGate({ kind: 'unsubscribed', message: err.message })
      } else {
        setGate({
          kind: 'error',
          message:
            err instanceof ApiError ? err.message : 'Could not load talent.',
        })
      }
      setTalents([])
    } finally {
      setLoading(false)
    }
  }, [query, minRating, tab])

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 220)
    return () => window.clearTimeout(t)
  }, [load])

  async function toggleWatchlist(row: TalentRow) {
    setBusyId(row.studentId)
    try {
      if (row.isWatchlisted) {
        await api(`/company/watchlist/${row.studentId}`, { method: 'DELETE' })
        toast.success(`Removed ${row.displayName} from your watchlist.`)
      } else {
        await api('/company/watchlist', {
          method: 'POST',
          body: JSON.stringify({ studentId: row.studentId }),
        })
        toast.success(`Added ${row.displayName} to your watchlist.`)
      }
      await load()
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not update watchlist.',
      )
    } finally {
      setBusyId(null)
    }
  }

  async function saveNote(studentId: string) {
    setBusyId(studentId)
    try {
      const note = (noteDrafts[studentId] ?? '').trim()
      await api(`/company/watchlist/${studentId}`, {
        method: 'PATCH',
        body: JSON.stringify({ note: note || null }),
      })
      toast.success('Note saved.')
      setEditingNoteId(null)
      await load()
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not save note.',
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="Talent directory"
        description="Browse opted-in public student profiles and save candidates to your watchlist. Verified, subscribed companies only."
      />

      {gate.kind === 'unverified' ? (
        <Alert
          variant="warning"
          title="Company verification required"
          className="mt-6 max-w-2xl"
        >
          {gate.message} Once an admin approves your company account and you
          activate a company plan, you can browse talent and build a watchlist
          here.
        </Alert>
      ) : gate.kind === 'unsubscribed' ? (
        <Alert
          variant="info"
          title="Company subscription required"
          className="mt-6 max-w-2xl"
        >
          <p>{gate.message}</p>
          <div className="mt-3">
            <Button to="/billing">View company plans</Button>
          </div>
        </Alert>
      ) : gate.kind === 'error' ? (
        <Alert variant="danger" title="Could not load talent" className="mt-6">
          {gate.message}
        </Alert>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-line pb-3">
            <button
              type="button"
              onClick={() => setTab('browse')}
              className={cn(
                'inline-flex min-h-10 items-center rounded-md px-4 text-sm font-semibold transition-colors',
                tab === 'browse'
                  ? 'bg-accent-subtle text-brand'
                  : 'text-ink-muted hover:bg-paper hover:text-ink',
              )}
            >
              Browse talent
            </button>
            <button
              type="button"
              onClick={() => setTab('watchlist')}
              className={cn(
                'inline-flex min-h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors',
                tab === 'watchlist'
                  ? 'bg-accent-subtle text-brand'
                  : 'text-ink-muted hover:bg-paper hover:text-ink',
              )}
            >
              Watchlist
              <span className="rounded-full bg-brand/15 px-2 py-0.5 text-xs font-bold text-brand">
                {watchlistCount}
              </span>
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Search talent"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Name, @username, headline, major, or strengths…"
              />
            </div>
            <Select
              label="Minimum rating"
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              options={RATING_FILTERS}
            />
          </div>

          {loading ? (
            <p className="mt-8 text-sm text-ink-muted">Loading talent…</p>
          ) : talents.length === 0 ? (
            <EmptyState
              className="mt-8"
              title={
                tab === 'watchlist'
                  ? 'Your watchlist is empty'
                  : 'No matching public profiles'
              }
              description={
                tab === 'watchlist'
                  ? 'Save promising students from Browse talent to keep track of them here.'
                  : 'Try broadening your search or lowering the minimum rating filter.'
              }
              action={
                tab === 'watchlist' ? (
                  <Button type="button" onClick={() => setTab('browse')}>
                    Browse talent
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {talents.map((t) => {
                const isEditing = editingNoteId === t.studentId
                return (
                  <li
                    key={t.studentId}
                    className="flex flex-col rounded-xl border border-line bg-surface p-5 shadow-[0_1px_0_rgba(33,20,58,0.04)]"
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-line bg-paper">
                        {t.pictureUrl ? (
                          <img
                            src={t.pictureUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-brand text-sm font-semibold text-white">
                            {t.displayName.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 font-semibold text-ink">
                          <span className="truncate">{t.displayName}</span>
                          {t.isPremium ? <PremiumBadge size="xs" /> : null}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          @{t.username}
                          {t.major ? ` · ${t.major}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === t.studentId}
                        onClick={() => void toggleWatchlist(t)}
                        aria-label={
                          t.isWatchlisted
                            ? `Remove ${t.displayName} from watchlist`
                            : `Add ${t.displayName} to watchlist`
                        }
                        className={cn(
                          'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors',
                          t.isWatchlisted
                            ? 'border-brand/30 bg-accent-subtle text-brand'
                            : 'border-line bg-paper text-ink-muted hover:text-ink',
                        )}
                      >
                        <BookmarkSimpleIcon
                          className="h-4.5 w-4.5"
                          weight={t.isWatchlisted ? 'fill' : 'regular'}
                        />
                      </button>
                    </div>

                    {t.headline ? (
                      <p className="mt-3 line-clamp-2 text-sm text-ink-muted">
                        {t.headline}
                      </p>
                    ) : null}

                    {t.strengths ? (
                      <p className="mt-2 line-clamp-2 text-xs text-ink-subtle">
                        Strengths: {t.strengths}
                      </p>
                    ) : null}

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Chip tone="neutral">
                        {t.completedProjects}{' '}
                        {t.completedProjects === 1 ? 'project' : 'projects'}
                      </Chip>
                      {t.avgRating != null ? (
                        <Chip tone="success">Avg {t.avgRating}/10</Chip>
                      ) : null}
                    </div>

                    {t.isWatchlisted ? (
                      <div className="mt-4 rounded-lg border border-line bg-paper/70 p-3">
                        {isEditing ? (
                          <div className="space-y-2">
                            <Input
                              label="Private note"
                              value={noteDrafts[t.studentId] ?? ''}
                              onChange={(e) =>
                                setNoteDrafts((prev) => ({
                                  ...prev,
                                  [t.studentId]: e.target.value,
                                }))
                              }
                              placeholder="e.g. Strong portfolio for Q2 brief"
                            />
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                className="min-h-8! px-3! text-xs!"
                                disabled={busyId === t.studentId}
                                onClick={() => void saveNote(t.studentId)}
                              >
                                Save
                              </Button>
                              <Button
                                type="button"
                                variant="tertiary"
                                className="min-h-8! px-2! text-xs!"
                                onClick={() => setEditingNoteId(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs text-ink-muted">
                              {t.watchlistNote
                                ? t.watchlistNote
                                : 'No private note yet.'}
                            </p>
                            <button
                              type="button"
                              className="shrink-0 text-xs font-semibold text-brand hover:underline"
                              onClick={() => {
                                setNoteDrafts((prev) => ({
                                  ...prev,
                                  [t.studentId]: t.watchlistNote ?? '',
                                }))
                                setEditingNoteId(t.studentId)
                              }}
                            >
                              {t.watchlistNote ? 'Edit note' : 'Add note'}
                            </button>
                          </div>
                        )}
                      </div>
                    ) : null}

                    <div className="mt-auto pt-4">
                      <Link
                        to={t.path}
                        className="inline-flex min-h-9 items-center text-sm font-semibold text-brand hover:underline"
                      >
                        View public profile →
                      </Link>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </AppShell>
  )
}
