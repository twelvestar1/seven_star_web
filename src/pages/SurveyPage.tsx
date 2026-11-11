import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PublicShell } from '../components/layout/PublicShell'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { DUMMY_SURVEY_QUESTIONS } from '../data/dummy'
import { ApiError, api } from '../lib/api'
import { USE_DUMMY_DATA } from '../lib/config'

type Question = {
  id: string
  position: number
  text: string
  options: string[]
  version: number
}

export function SurveyPage() {
  const navigate = useNavigate()
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [step, setStep] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    void (async () => {
      if (USE_DUMMY_DATA) {
        setQuestions(DUMMY_SURVEY_QUESTIONS)
        setLoading(false)
        return
      }
      try {
        const data = await api<{ questions: Question[] }>('/survey/questions')
        setQuestions(data.questions)
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : 'Could not load survey questions.',
        )
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const total = questions.length || 1
  const progress = useMemo(
    () => Math.round(((step + 1) / total) * 100),
    [step, total],
  )
  const current = questions[step]

  async function next() {
    if (!current) return
    if (!answers[current.id]) {
      setError('Please choose an option to continue.')
      return
    }
    setError(null)
    if (step < questions.length - 1) {
      setStep((s) => s + 1)
      return
    }

    setSubmitting(true)
    try {
      if (USE_DUMMY_DATA) {
        navigate('/survey/suggestions?session=dummy')
        return
      }
      const payload: Record<string, string> = {}
      for (const q of questions) {
        payload[q.id] = answers[q.id] ?? ''
        payload[`q${q.position}`] = answers[q.id] ?? ''
      }
      const res = await api<{ sessionId: string }>('/survey/responses', {
        method: 'POST',
        body: JSON.stringify({
          answers: payload,
          questionVersion: current.version ?? 1,
        }),
      })
      navigate(`/survey/suggestions?session=${res.sessionId}`)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not save your answers.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <PageHeader
          title="Career survey"
          description="No account needed. Answer a few questions to see suggested projects."
        />

        <div className="mt-6" aria-live="polite">
          <p className="text-sm font-semibold text-ink">
            Step {Math.min(step + 1, total)} of {total}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-md bg-line">
            <div
              className="h-full bg-accent transition-all duration-200 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {loading ? (
          <p className="mt-8 text-ink-muted">Loading questions…</p>
        ) : null}

        {error ? (
          <Alert variant="danger" title="Something went wrong" className="mt-6">
            {error}
          </Alert>
        ) : null}

        {current ? (
          <div className="mt-8 space-y-6 animate-[fadeRise_200ms_ease-out]">
            <h2 className="font-display text-xl font-semibold text-ink md:text-2xl">
              {current.text}
            </h2>
            <Select
              label="Your answer"
              name={`q-${current.id}`}
              required
              placeholder="Choose one"
              value={answers[current.id] ?? ''}
              onChange={(e) =>
                setAnswers((prev) => ({
                  ...prev,
                  [current.id]: e.target.value,
                }))
              }
              options={current.options.map((o) => ({ value: o, label: o }))}
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                variant="secondary"
                disabled={step === 0 || submitting}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                Back
              </Button>
              <Button
                type="button"
                disabled={submitting}
                onClick={() => void next()}
              >
                {step < questions.length - 1
                  ? 'Continue'
                  : submitting
                    ? 'Getting suggestions…'
                    : 'See suggestions'}
              </Button>
            </div>
          </div>
        ) : !loading && !error ? (
          <Alert variant="warning" title="Survey not ready" className="mt-8">
            No active questions yet. Ask an admin to publish the survey.
          </Alert>
        ) : null}
      </div>
    </PublicShell>
  )
}
