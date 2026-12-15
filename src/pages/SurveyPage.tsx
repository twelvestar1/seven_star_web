import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PublicShell } from '../components/layout/PublicShell'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { ChoiceCards } from '../components/ui/ChoiceCards'
import { Input } from '../components/ui/Input'
import { LoadingBlock } from '../components/ui/Spinner'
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
import { saveSurveySession } from '../lib/surveySession'
import { cn } from '../lib/cn'

type Question = {
  id: string
  position: number
  text: string
  options: string[]
  version: number
  allowMultiple?: boolean
}

type AnswerValue = string | string[]

const OTHER_VALUE = '__other__'

type Phase = 'intro' | 'region' | 'class' | 'questions'

function hasAnswer(value: AnswerValue | undefined): boolean {
  if (Array.isArray(value)) return value.length > 0
  return Boolean(value)
}

export function SurveyPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 md:py-14">
        <SurveyFlow />
      </div>
    </PublicShell>
  )
}

/** Survey steps. Landing (embedded) shows the Start survey intro first; compact type in the hero card. */
export function SurveyFlow({ embedded = false }: { embedded?: boolean }) {
  const navigate = useNavigate()
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({})
  const [phase, setPhase] = useState<Phase>('intro')
  const [step, setStep] = useState(0)
  const [region, setRegion] = useState<SurveyRegion | ''>('')
  const [otherCountry, setOtherCountry] = useState('')
  const [schoolClass, setSchoolClass] = useState('')
  const [otherText, setOtherText] = useState<Record<string, string>>({})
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

  const questionCount = questions.length
  const totalSteps = questionCount + 2 // region + class + questions
  const displayStep =
    phase === 'intro'
      ? 0
      : phase === 'region'
        ? 1
        : phase === 'class'
          ? 2
          : step + 3
  const progress = useMemo(() => {
    if (phase === 'intro') return 0
    return Math.round((displayStep / Math.max(totalSteps, 1)) * 100)
  }, [displayStep, phase, totalSteps])

  const current = questions[step]

  function selectAnswer(questionId: string, value: AnswerValue) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
    setError(null)
  }

  async function submitAll(finalAnswers: Record<string, AnswerValue>) {
    if (!region || !schoolClass) return
    if (region === 'OTHER' && !otherCountry.trim()) return
    const version = questions[0]?.version ?? current?.version ?? 1
    setSubmitting(true)
    setError(null)
    try {
      if (USE_DUMMY_DATA) {
        saveSurveySession('dummy')
        navigate('/survey/suggestions?session=dummy')
        return
      }
      const payload: Record<string, AnswerValue> = {
        region,
        schoolClass,
      }
      if (region === 'OTHER') {
        payload.otherCountry = otherCountry.trim()
      }
      const resolved = resolveOther({ ...answers, ...finalAnswers })
      for (const q of questions) {
        const answer = resolved[q.id] ?? (q.allowMultiple ? [] : '')
        payload[q.id] = answer
        payload[`q${q.position}`] = answer
      }
      const res = await api<{ sessionId: string }>('/survey/responses', {
        method: 'POST',
        body: JSON.stringify({
          answers: payload,
          region,
          schoolClass,
          otherCountry: region === 'OTHER' ? otherCountry.trim() : undefined,
          questionVersion: version,
        }),
      })
      saveSurveySession(res.sessionId)
      navigate(`/survey/suggestions?session=${res.sessionId}`)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not save your answers.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  function resolveOther(
    raw: Record<string, AnswerValue>,
  ): Record<string, AnswerValue> {
    const resolved: Record<string, AnswerValue> = {}
    for (const [k, v] of Object.entries(raw)) {
      if (Array.isArray(v)) {
        resolved[k] = v.map((item) =>
          item === OTHER_VALUE ? (otherText[k] ?? '').trim() : item,
        ).filter(Boolean)
      } else if (v === OTHER_VALUE) {
        resolved[k] = (otherText[k] ?? '').trim()
      } else {
        resolved[k] = v
      }
    }
    return resolved
  }

  async function nextQuestion() {
    if (!current) return
    if (!hasAnswer(answers[current.id])) {
      setError(
        current.allowMultiple
          ? 'Select at least one option to continue.'
          : 'Choose one answer to continue.',
      )
      return
    }
    const val = answers[current.id]
    const hasOther = Array.isArray(val)
      ? val.includes(OTHER_VALUE)
      : val === OTHER_VALUE
    if (hasOther && !(otherText[current.id] ?? '').trim()) {
      setError('Please type your answer for "Other".')
      return
    }
    setError(null)
    if (step < questions.length - 1) {
      setStep((s) => s + 1)
      return
    }
    await submitAll(answers)
  }

  function nextFromRegion() {
    if (!region) {
      setError('Choose where you study to continue.')
      return
    }
    if (region === 'OTHER' && otherCountry.trim().length < 2) {
      setError('Enter the country where you study.')
      return
    }
    setError(null)
    setPhase('class')
  }

  function nextFromClass() {
    if (!region || !schoolClass || !isSchoolClassForRegion(region, schoolClass)) {
      setError('Choose your class or year to continue.')
      return
    }
    setError(null)
    setPhase('questions')
    setStep(0)
  }

  const stepAnim = embedded
    ? 'animate-[dealIn_420ms_cubic-bezier(0.22,1,0.36,1)]'
    : 'animate-[stepIn_260ms_cubic-bezier(0.22,1,0.36,1)]'
  const h2 = embedded
    ? 'font-display text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl'
    : 'font-display text-2xl font-semibold text-ink md:text-3xl'

  return (
      <div>
        {phase !== 'intro' ? (
          <div className={embedded ? 'mb-5' : 'mb-8'} aria-live="polite">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
              {phase === 'questions'
                ? `Question ${step + 1} of ${Math.max(questionCount, 1)}`
                : phase === 'region'
                  ? 'About you · 1 of 2'
                  : 'About you · 2 of 2'}
            </p>
            {embedded ? (
              <div className="mt-3 flex gap-1" aria-hidden="true">
                {Array.from({ length: totalSteps }, (_, i) => (
                  <span
                    key={i}
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-accent-subtle"
                  >
                    <span
                      className={cn(
                        'block h-full origin-left rounded-full bg-brand transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        i < displayStep ? 'scale-x-100' : 'scale-x-0',
                      )}
                    />
                  </span>
                ))}
              </div>
            ) : (
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-accent-subtle">
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
        ) : null}

        {loading ? (
          <LoadingBlock label="Loading questions…" className="mt-4" />
        ) : null}

        {error ? (
          <Alert variant="danger" title="Something went wrong" className="mt-4">
            {error}
          </Alert>
        ) : null}

        {!loading && phase === 'intro' ? (
          <div className={cn(stepAnim, 'space-y-6')}>
            {!embedded ? (
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                Two minutes strength survey
              </p>
            ) : null}
            {embedded ? (
              <h2 className={h2}>What are you naturally good at?</h2>
            ) : (
              <h1 className="font-display text-3xl font-semibold text-ink md:text-4xl">
                What are you naturally good at?
              </h1>
            )}
            <p className={cn('text-ink-muted', !embedded && 'max-w-md text-base')}>
              {embedded
                ? "We'll match you with educational projects that play to your strengths — then you can register to start one."
                : "No account needed. We'll match you with educational projects that play to your strengths — then you can register to start one."}
            </p>
            <Button
              type="button"
              onClick={() => {
                if (questions.length === 0) {
                  setError('No active questions yet.')
                  return
                }
                setPhase('region')
              }}
            >
              Start survey
            </Button>
          </div>
        ) : null}

        {!loading && phase === 'region' ? (
          <div className={cn(stepAnim, 'space-y-6')}>
            <h2 className={h2}>
              Where do you study?
            </h2>
            <p className="text-ink-muted">Choose one, then tap Next.</p>
            <ChoiceCards
              name="region"
              value={region}
              onChange={(value) => {
                if (!isSurveyRegion(value)) return
                setRegion(value)
                setSchoolClass('')
                if (value !== 'OTHER') setOtherCountry('')
                setError(null)
              }}
              options={SURVEY_REGIONS.map((r) => ({
                value: r.value,
                label: r.label,
              }))}
            />
            {region === 'OTHER' ? (
              <Input
                label="Country"
                name="otherCountry"
                value={otherCountry}
                onChange={(e) => {
                  setOtherCountry(e.target.value)
                  setError(null)
                }}
                placeholder="e.g. Kenya, India, Brazil"
                required
                autoComplete="country-name"
              />
            ) : null}
            <div className="flex items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPhase('intro')}
              >
                Back
              </Button>
              <Button
                type="button"
                disabled={
                  !region ||
                  (region === 'OTHER' && otherCountry.trim().length < 2)
                }
                onClick={() => nextFromRegion()}
              >
                Next
              </Button>
            </div>
          </div>
        ) : null}

        {!loading && phase === 'class' ? (
          <div className={cn(stepAnim, 'space-y-6')}>
            <h2 className={h2}>
              What's your current class or year?
            </h2>
            <p className="text-ink-muted">
              {region === 'OTHER'
                ? 'Pick the closest US grade equivalent, then tap Next.'
                : 'Choose one, then tap Next.'}
            </p>
            <ChoiceCards
              name="schoolClass"
              columns={2}
              value={schoolClass}
              onChange={(value) => {
                if (!region || !isSchoolClassForRegion(region, value)) return
                setSchoolClass(value)
                setError(null)
              }}
              options={classOptions.map((c) => ({
                value: c.value,
                label: c.label,
                hint: c.typicalAge,
              }))}
            />
            <div className="flex items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPhase('region')}
              >
                Back
              </Button>
              <Button
                type="button"
                disabled={!schoolClass}
                onClick={() => nextFromClass()}
              >
                Next
              </Button>
            </div>
          </div>
        ) : null}

        {!loading && phase === 'questions' && current ? (
          <div
            key={current.id}
            className={cn(stepAnim, 'space-y-6')}
          >
            <h2 className={h2}>
              {current.text}
            </h2>
            <p className="text-ink-muted">
              {current.allowMultiple
                ? 'Select all that apply, then tap Next.'
                : 'Choose one, then tap Next.'}
            </p>
            {(() => {
              const opts = [
                ...current.options.map((o) => ({ value: o, label: o })),
                { value: OTHER_VALUE, label: 'Other' },
              ]
              const isOtherSelected = Array.isArray(answers[current.id])
                ? (answers[current.id] as string[]).includes(OTHER_VALUE)
                : answers[current.id] === OTHER_VALUE
              return (
                <>
                  {current.allowMultiple ? (
                    <ChoiceCards
                      name={`q-${current.id}`}
                      multiple
                      value={
                        Array.isArray(answers[current.id])
                          ? (answers[current.id] as string[])
                          : []
                      }
                      onChange={(value) => selectAnswer(current.id, value)}
                      options={opts}
                    />
                  ) : (
                    <ChoiceCards
                      name={`q-${current.id}`}
                      value={
                        typeof answers[current.id] === 'string'
                          ? (answers[current.id] as string)
                          : ''
                      }
                      onChange={(value) => selectAnswer(current.id, value)}
                      options={opts}
                    />
                  )}
                  {isOtherSelected ? (
                    <input
                      type="text"
                      placeholder="Please specify…"
                      className="w-full rounded-lg border border-line bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-brand"
                      value={otherText[current.id] ?? ''}
                      onChange={(e) =>
                        setOtherText((prev) => ({
                          ...prev,
                          [current.id]: e.target.value,
                        }))
                      }
                      autoFocus
                    />
                  ) : null}
                </>
              )
            })()}
            <div className="flex items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                disabled={submitting}
                className={cn(!step && 'opacity-90')}
                onClick={() => {
                  if (step === 0) {
                    setPhase('class')
                    return
                  }
                  setStep((s) => Math.max(0, s - 1))
                }}
              >
                Back
              </Button>
              <Button
                type="button"
                loading={submitting}
                disabled={submitting || !hasAnswer(answers[current.id])}
                onClick={() => void nextQuestion()}
              >
                {step < questions.length - 1 ? 'Next' : 'See matches'}
              </Button>
            </div>
          </div>
        ) : null}

        {!loading &&
        !error &&
        phase !== 'intro' &&
        questions.length === 0 ? (
          <Alert variant="warning" title="Survey not ready" className="mt-8">
            No active questions yet. Ask an admin to publish the survey.
          </Alert>
        ) : null}
      </div>
  )
}
