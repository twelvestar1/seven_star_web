import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PublicShell } from '../components/layout/PublicShell'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { LoadingBlock } from '../components/ui/Spinner'
import { Select } from '../components/ui/Select'
import { DUMMY_SURVEY_QUESTIONS } from '../data/dummy'
import {
  isSchoolClassForRegion,
  isSurveyRegion,
  schoolClassesFor,
  SURVEY_REGIONS,
  type SurveyRegion,
} from '../data/schoolLevels'
import { ApiError, api } from '../lib/api'
import { USE_DUMMY_DATA } from '../lib/config'

type Question = {
  id: string
  position: number
  text: string
  options: string[]
  version: number
}

type Phase = 'context' | 'questions'

export function SurveyPage() {
  const navigate = useNavigate()
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [phase, setPhase] = useState<Phase>('context')
  const [step, setStep] = useState(0)
  const [region, setRegion] = useState<SurveyRegion | ''>('')
  const [schoolClass, setSchoolClass] = useState('')
  const [contextError, setContextError] = useState<string | null>(null)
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

  const classOptions = useMemo(
    () => (region ? schoolClassesFor(region) : []),
    [region],
  )

  const totalSteps = questions.length + 1
  const displayStep = phase === 'context' ? 1 : step + 2
  const progress = useMemo(
    () => Math.round((displayStep / Math.max(totalSteps, 1)) * 100),
    [displayStep, totalSteps],
  )
  const current = questions[step]

  function continueFromContext() {
    if (!region || !isSurveyRegion(region)) {
      setContextError('Select your country or region.')
      return
    }
    if (!schoolClass || !isSchoolClassForRegion(region, schoolClass)) {
      setContextError('Select your current class or year.')
      return
    }
    setContextError(null)
    setError(null)
    if (questions.length === 0) {
      setError('No active questions yet.')
      return
    }
    setPhase('questions')
    setStep(0)
  }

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

    if (!region || !schoolClass) {
      setPhase('context')
      setContextError('Select your country and class before finishing.')
      return
    }

    setSubmitting(true)
    try {
      if (USE_DUMMY_DATA) {
        navigate('/survey/suggestions?session=dummy')
        return
      }
      const payload: Record<string, string> = {
        region,
        schoolClass,
      }
      for (const q of questions) {
        payload[q.id] = answers[q.id] ?? ''
        payload[`q${q.position}`] = answers[q.id] ?? ''
      }
      const res = await api<{ sessionId: string }>('/survey/responses', {
        method: 'POST',
        body: JSON.stringify({
          answers: payload,
          region,
          schoolClass,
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
          title="Start with you"
          description="Build your strengths profile — no account needed. Tell us where you study, then answer a few quick questions to find educational projects that fit."
        />

        <div className="mt-6" aria-live="polite">
          <p className="text-sm font-semibold text-ink">
            Step {Math.min(displayStep, totalSteps)} of {totalSteps}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-md bg-line">
            <div
              className="h-full bg-accent transition-all duration-200 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {loading ? (
          <LoadingBlock label="Loading questions…" className="mt-4" />
        ) : null}

        {error ? (
          <Alert variant="danger" title="Something went wrong" className="mt-6">
            {error}
          </Alert>
        ) : null}

        {!loading && phase === 'context' ? (
          <div className="mt-8 space-y-6 animate-[fadeRise_200ms_ease-out]">
            <h2 className="font-display text-xl font-semibold text-ink md:text-2xl">
              Where do you study?
            </h2>
            <p className="text-ink-muted">
              We use your country and class only to tailor suggestions — not to
              identify you.
            </p>
            {contextError ? (
              <Alert variant="danger" title="Almost there">
                {contextError}
              </Alert>
            ) : null}
            <Select
              label="Country or region"
              name="region"
              required
              placeholder="Choose one"
              value={region}
              onChange={(e) => {
                const next = e.target.value
                setRegion(isSurveyRegion(next) ? next : '')
                setSchoolClass('')
                setContextError(null)
              }}
              options={SURVEY_REGIONS.map((r) => ({
                value: r.value,
                label: r.label,
              }))}
            />
            <Select
              label="Current class / year"
              name="schoolClass"
              required
              placeholder={region ? 'Choose one' : 'Select a country first'}
              value={schoolClass}
              disabled={!region}
              helperText={
                region
                  ? 'Pick the level that matches where you are now.'
                  : undefined
              }
              onChange={(e) => {
                setSchoolClass(e.target.value)
                setContextError(null)
              }}
              options={classOptions.map((c) => ({
                value: c.value,
                label: `${c.label} · ages ${c.typicalAge}`,
              }))}
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="button" onClick={continueFromContext}>
                Continue
              </Button>
            </div>
          </div>
        ) : null}

        {!loading && phase === 'questions' && current ? (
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
                disabled={submitting}
                onClick={() => {
                  if (step === 0) {
                    setPhase('context')
                    return
                  }
                  setStep((s) => Math.max(0, s - 1))
                }}
              >
                Back
              </Button>
              <Button
                type="button"
                loading={submitting && step >= questions.length - 1}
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
        ) : null}

        {!loading &&
        !error &&
        phase === 'questions' &&
        questions.length === 0 ? (
          <Alert variant="warning" title="Survey not ready" className="mt-8">
            No active questions yet. Ask an admin to publish the survey.
          </Alert>
        ) : null}
      </div>
    </PublicShell>
  )
}
