import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PublicShell } from '../components/layout/PublicShell'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { ApiError, api } from '../lib/api'

type Suggestion = {
  projectId: string
  title: string
  reason: string
  score: number
}

export function SurveySuggestionsPage() {
  const [params] = useSearchParams()
  const sessionId = params.get('session')
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(sessionId))

  useEffect(() => {
    if (!sessionId) {
      setLoading(false)
      return
    }
    void (async () => {
      try {
        const data = await api<{ suggestions: Suggestion[] }>(
          `/survey/suggestions/${sessionId}`,
        )
        setSuggestions(data.suggestions ?? [])
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : 'Could not load suggestions.',
        )
      } finally {
        setLoading(false)
      }
    })()
  }, [sessionId])

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
        <PageHeader
          title="Suggested projects"
          description="Based on your answers — ranked best match first. Create a free account to start a project."
        />

        {loading ? (
          <p className="mt-8 text-ink-muted">Loading suggestions…</p>
        ) : null}

        {error ? (
          <Alert variant="danger" title="Could not load suggestions" className="mt-6">
            {error}
          </Alert>
        ) : null}

        {!sessionId ? (
          <Alert variant="warning" title="No survey session" className="mt-6">
            Take the survey first to get personalised suggestions.
          </Alert>
        ) : null}

        <ul className="mt-8 space-y-4">
          {suggestions.map((item, index) => (
            <li key={item.projectId}>
              <Card
                title={`${index + 1}. ${item.title}`}
                description={item.reason}
                href={`/register?role=student&project=${item.projectId}`}
              />
            </li>
          ))}
        </ul>

        {!loading && sessionId && suggestions.length === 0 && !error ? (
          <Alert variant="info" title="No matches yet" className="mt-6">
            Browse the full catalogue or check back when more projects are
            published.
          </Alert>
        ) : null}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button to="/register?role=student">Register to start</Button>
          <Button variant="secondary" to="/login">
            Log in
          </Button>
          <Button variant="tertiary" to="/survey">
            Retake survey
          </Button>
        </div>
      </div>
    </PublicShell>
  )
}
