import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PublicShell } from '../components/layout/PublicShell'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'
import { LoadingBlock } from '../components/ui/Spinner'
import { DUMMY_SUGGESTIONS } from '../data/dummy'
import { ApiError, api } from '../lib/api'
import { USE_DUMMY_DATA } from '../lib/config'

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
  const [loading, setLoading] = useState<boolean>(
    Boolean(sessionId) || USE_DUMMY_DATA,
  )

  useEffect(() => {
    void (async () => {
      if (USE_DUMMY_DATA) {
        setSuggestions(DUMMY_SUGGESTIONS)
        setLoading(false)
        return
      }
      if (!sessionId) {
        setLoading(false)
        return
      }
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
          title="Projects that fit your strengths"
          description="Personalized educational project matches from your strengths profile — ranked best fit first. Create a free student account to start one."
        />

        {loading ? (
          <LoadingBlock label="Loading suggestions…" className="mt-4" />
        ) : null}

        {error ? (
          <Alert
            variant="danger"
            title="Could not load suggestions"
            className="mt-6"
          >
            {error}
          </Alert>
        ) : null}

        {!USE_DUMMY_DATA && !sessionId ? (
          <Alert variant="warning" title="No survey session" className="mt-6">
            Take the survey first to get personalised suggestions.
          </Alert>
        ) : null}

        <ul className="mt-8 space-y-4">
          {suggestions.map((item, index) => (
            <li
              key={item.projectId}
              className="animate-[fadeRise_200ms_ease-out]"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <Card
                title={`${index + 1}. ${item.title}`}
                description={item.reason}
                href={`/register?role=student&project=${item.projectId}`}
              />
            </li>
          ))}
        </ul>

        {!loading && suggestions.length === 0 && !error ? (
          <EmptyState
            className="mt-6"
            title="No matches yet"
            description="Browse the full catalogue or check back when more projects are published."
            action={<Button to="/login">Log in to browse</Button>}
          />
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
