import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SparkleIcon } from '@phosphor-icons/react'
import { PublicShell } from '../components/layout/PublicShell'
import { ProjectMatchCard } from '../components/projects/ProjectMatchCard'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Reveal } from '../components/ui/Reveal'
import { LoadingBlock } from '../components/ui/Spinner'
import { toast } from '../components/ui/Toast'
import { DUMMY_PROJECTS, DUMMY_SUGGESTIONS } from '../data/dummy'
import { ApiError, api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { USE_DUMMY_DATA } from '../lib/config'
import {
  claimPendingSurvey,
  savePendingProject,
  saveSurveySession,
} from '../lib/surveySession'

type Suggestion = {
  projectId: string
  title: string
  reason: string
  score: number
  field?: string
  companyName?: string
  description?: string
  isPaid?: boolean
  compensation?: string | null
  labels?: string[]
}

export function SurveySuggestionsPage() {
  const [params] = useSearchParams()
  const sessionId = params.get('session')
  const { user } = useAuth()
  const isStudent = user?.role === 'student'
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(
    Boolean(sessionId) || USE_DUMMY_DATA,
  )
  const [startingId, setStartingId] = useState<string | null>(null)

  useEffect(() => {
    if (sessionId) saveSurveySession(sessionId)
  }, [sessionId])

  useEffect(() => {
    void (async () => {
      if (USE_DUMMY_DATA) {
        setSuggestions(
          DUMMY_SUGGESTIONS.map((s) => {
            const p = DUMMY_PROJECTS.find((d) => d.id === s.projectId)
            return {
              ...s,
              field: p?.field,
              companyName: p?.company,
              description: p?.description.slice(0, 180),
              isPaid: p?.isPaid,
              compensation: p?.compensation ?? null,
              labels: p?.labels,
            }
          }),
        )
        setLoading(false)
        return
      }

      if (isStudent && !sessionId) {
        try {
          await claimPendingSurvey()
          const mine = await api<{
            session: { sessionId: string; suggestions: Suggestion[] } | null
          }>('/survey/mine')
          if (mine.session) {
            setSuggestions(mine.session.suggestions ?? [])
            saveSurveySession(mine.session.sessionId)
          }
        } catch (err) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Could not load your saved survey.',
          )
        } finally {
          setLoading(false)
        }
        return
      }

      if (!sessionId) {
        setLoading(false)
        return
      }

      try {
        if (isStudent) {
          await api(`/survey/sessions/${sessionId}/claim`, {
            method: 'POST',
          }).catch(() => undefined)
        }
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
  }, [sessionId, isStudent])

  async function startProject(projectId: string) {
    setStartingId(projectId)
    try {
      if (USE_DUMMY_DATA) {
        toast.success('Project started (demo).')
        return
      }
      const res = await api<{ participation: { status: string } }>(
        `/projects/${projectId}/start`,
        { method: 'POST' },
      )
      if (res.participation.status === 'awaiting_parent') {
        toast.info('Started — waiting for parent approval.')
      } else {
        toast.success('Project started.')
      }
      window.location.assign(`/student/projects/${projectId}`)
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not start project.',
      )
    } finally {
      setStartingId(null)
    }
  }

  function guestRegisterPath(projectId: string) {
    savePendingProject(projectId)
    if (sessionId) saveSurveySession(sessionId)
    const q = new URLSearchParams({
      role: 'student',
      project: projectId,
    })
    if (sessionId) q.set('survey', sessionId)
    return `/register?${q.toString()}`
  }

  function guestLoginPath(projectId: string) {
    savePendingProject(projectId)
    if (sessionId) saveSurveySession(sessionId)
    const q = new URLSearchParams({
      next: `/student/projects/${projectId}`,
    })
    if (sessionId) q.set('survey', sessionId)
    return `/login?${q.toString()}`
  }

  const showList = !loading && suggestions.length > 0

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <section className="relative overflow-hidden rounded-2xl border border-line bg-surface animate-[fadeRise_500ms_cubic-bezier(0.22,1,0.36,1)_both]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(124,92,191,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(45,158,148,0.1),transparent_50%)]"
          />
          <div className="relative flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                <SparkleIcon className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
                Strengths survey
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.02em] text-ink sm:text-4xl">
                Projects that fit your strengths
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
                Ranked from your survey answers. Start one when you’re ready —
                create a free student account if you haven’t already.
              </p>
              {showList ? (
                <p className="mt-4 text-xs font-medium text-ink-subtle">
                  {suggestions.length} match{suggestions.length === 1 ? '' : 'es'}
                </p>
              ) : null}
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {!isStudent ? (
                <>
                  <Button to="/register?role=student">Create student account</Button>
                  <Button variant="secondary" to="/login">
                    Log in
                  </Button>
                </>
              ) : (
                <Button to="/student/projects" variant="secondary">
                  Browse all projects
                </Button>
              )}
              <Button variant="tertiary" to="/#survey">
                Retake survey
              </Button>
            </div>
          </div>
        </section>

        {loading ? (
          <LoadingBlock label="Finding matches…" className="mt-8" />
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

        {!USE_DUMMY_DATA && !sessionId && !isStudent ? (
          <Alert variant="warning" title="No survey session" className="mt-6">
            <Link to="/#survey" className="font-semibold text-brand hover:underline">
              Take the survey
            </Link>{' '}
            first to get personalised suggestions.
          </Alert>
        ) : null}

        {showList ? (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {suggestions.map((item, index) => (
              <Reveal as="li" key={item.projectId} delay={Math.min(index, 5) * 70}>
                <ProjectMatchCard
                  item={item}
                  rank={index + 1}
                  detailTo={
                    isStudent
                      ? `/student/projects/${item.projectId}`
                      : guestRegisterPath(item.projectId)
                  }
                  primaryAction={
                    isStudent
                      ? {
                          label: 'Start this project',
                          onClick: () => void startProject(item.projectId),
                          loading: startingId === item.projectId,
                        }
                      : {
                          label: 'Create account to start',
                          to: guestRegisterPath(item.projectId),
                        }
                  }
                  footer={
                    !isStudent ? (
                      <>
                        Already have an account?{' '}
                        <Link
                          to={guestLoginPath(item.projectId)}
                          className="font-semibold text-brand hover:underline"
                        >
                          Log in
                        </Link>
                      </>
                    ) : undefined
                  }
                />
              </Reveal>
            ))}
          </ul>
        ) : null}

        {!loading && suggestions.length === 0 && !error ? (
          <EmptyState
            className="mt-8"
            title="No matches yet"
            description="Browse the catalogue or retake the survey when more projects are published."
            action={<Button to="/#survey">Retake survey</Button>}
          />
        ) : null}
      </div>
    </PublicShell>
  )
}