import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PublicShell } from '../../components/layout/PublicShell'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { PremiumBadge } from '../../components/ui/PremiumBadge'
import { ApiError, api } from '../../lib/api'

type SearchResult = {
  username: string
  displayName: string
  headline: string | null
  publicSlug: string
  path: string
  isPremium?: boolean
}

export function CareerSearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const handle = window.setTimeout(() => {
      void (async () => {
        setLoading(true)
        try {
          const q = query.trim()
          const data = await api<{ results: SearchResult[] }>(
            `/career/search${q ? `?q=${encodeURIComponent(q)}` : ''}`,
          )
          setResults(data.results)
          setError(null)
        } catch (err) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Could not search career profiles.',
          )
        } finally {
          setLoading(false)
        }
      })()
    }, 250)
    return () => window.clearTimeout(handle)
  }, [query])

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader
          title="Public career profiles"
          description="Search opted-in student profiles. No email, phone, age, or school is shown."
        />

        <div className="mt-6">
          <Input
            label="Search"
            name="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, username, or headline"
          />
        </div>

        {error ? (
          <p className="mt-6 text-sm text-danger" role="alert">
            {error}
          </p>
        ) : null}

        {loading ? (
          <p className="mt-8 text-ink-muted">Searching…</p>
        ) : results.length === 0 ? (
          <EmptyState
            className="mt-8"
            title="No public profiles match"
            description="Only students who opted in appear here. Try another name or clear the search."
            action={
              query ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setQuery('')}
                >
                  Clear search
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ul className="mt-8 space-y-3">
            {results.map((r) => (
              <li key={r.publicSlug}>
                <Link
                  to={r.path}
                  className="block rounded-lg border border-line bg-surface p-4 transition-colors hover:border-brand/40 hover:bg-accent-subtle"
                >
                  <p className="flex items-center gap-1 font-semibold text-ink">
                    {r.displayName}
                    {r.isPremium ? <PremiumBadge size="xs" /> : null}
                  </p>
                  <p className="text-sm text-ink-muted">@{r.username}</p>
                  {r.headline ? (
                    <p className="mt-2 text-sm text-ink-muted">{r.headline}</p>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PublicShell>
  )
}
