import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
import { Textarea } from '../../components/ui/Textarea'
import { getDummySubmission } from '../../data/dummy'
import { USE_DUMMY_DATA } from '../../lib/config'

const RATING_OPTIONS = Array.from({ length: 6 }, (_, i) => {
  const value = String(i + 5)
  return { value, label: value }
})

export function CompanyReviewPage() {
  const { submissionId } = useParams()
  const submission = USE_DUMMY_DATA
    ? getDummySubmission(submissionId)
    : null

  const [rating, setRating] = useState('8')
  const [praise1, setPraise1] = useState('')
  const [improvement, setImprovement] = useState('')
  const [praise2, setPraise2] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const preview = useMemo(() => {
    const parts = [praise1, improvement, praise2].map((p) => p.trim()).filter(Boolean)
    return parts.join(' ')
  }, [praise1, improvement, praise2])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <AppShell>
      <PageHeader
        title="Review submission"
        description="Submission first, then sandwich feedback and a whole-number rating from 5–10."
      />

      <section className="mt-8 max-w-3xl space-y-3 rounded-lg border border-line bg-surface p-4 md:p-6">
        <h2 className="text-lg font-semibold text-ink">Student work</h2>
        {submission ? (
          <>
            <p className="text-sm text-ink-muted">
              {submission.studentDisplayName} (@{submission.studentUsername}) ·{' '}
              {submission.projectTitle} · {submission.submittedAtLabel}
            </p>
            <p className="text-ink">{submission.text}</p>
            {submission.link ? (
              <a
                href={submission.link}
                className="text-teal underline-offset-2 hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                Open linked work
              </a>
            ) : null}
          </>
        ) : (
          <p className="text-ink-muted">Submission will load from the API.</p>
        )}
      </section>

      {submitted ? (
        <Alert variant="success" title="Review submitted" className="mt-8 max-w-3xl">
          The student can approve the comment before any public profile use.
          Rating recorded: <span className="font-semibold text-rating">{rating}</span>
          /10.
        </Alert>
      ) : (
        <form className="mt-8 max-w-3xl space-y-4" onSubmit={onSubmit}>
          <Select
            label="Rating (5–10)"
            name="rating"
            required
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            options={RATING_OPTIONS}
            helperText="Whole numbers only — not a 5-star widget."
          />
          <Textarea
            label="Praise"
            name="praise1"
            required
            rows={3}
            value={praise1}
            onChange={(e) => setPraise1(e.target.value)}
          />
          <Textarea
            label="Improvement"
            name="improvement"
            required
            rows={3}
            value={improvement}
            onChange={(e) => setImprovement(e.target.value)}
          />
          <Textarea
            label="Praise"
            name="praise2"
            required
            rows={3}
            value={praise2}
            onChange={(e) => setPraise2(e.target.value)}
          />

          {preview ? (
            <Alert variant="info" title="Combined preview">
              {preview}
            </Alert>
          ) : null}

          <Alert variant="info">
            Students approve reviews before anything appears on a public profile.
          </Alert>

          <Button type="submit">Submit review</Button>
        </form>
      )}
    </AppShell>
  )
}
