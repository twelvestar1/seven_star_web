import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { DetailSkeleton } from '../../components/ui/PageSkeletons'
import { SubmissionFileList } from '../../components/files/SubmissionFilePreview'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { formatSubmittedAt } from '../../lib/dates'
import { getDummySubmission } from '../../data/dummy'
import type { SubmissionFile } from '../../lib/submissionFiles'

const RATING_OPTIONS = Array.from({ length: 6 }, (_, i) => {
  const value = String(i + 5)
  return { value, label: value }
})

type Submission = {
  id: string
  text: string | null
  link: string | null
  files?: SubmissionFile[]
  submittedAt: string
  participationId: string
  projectId: string
  projectTitle: string
  studentUsername: string
  studentDisplayName: string
  isPaid?: boolean
  compensationAmount?: number | null
  currency?: string | null
  paymentStatus?: string | null
  review: {
    id: string
    rating: number
    praise1: string
    improvement: string
    praise2: string
  } | null
}

export function CompanyReviewPage() {
  const { submissionId } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [rating, setRating] = useState('8')
  const [praise1, setPraise1] = useState('')
  const [improvement, setImprovement] = useState('')
  const [praise2, setPraise2] = useState('')
  const [saving, setSaving] = useState(false)
  const [marking, setMarking] = useState(false)
  const [formInitialized, setFormInitialized] = useState(false)

  const { data: queryData, error, isLoading: loading } = useQuery({
    queryKey: ['company-review', submissionId],
    queryFn: () => {
      if (USE_DUMMY_DATA) {
        const d = getDummySubmission(submissionId!)
        return Promise.resolve<{ submission: Submission }>({
          submission: {
            id: d.id,
            text: d.text,
            link: d.link ?? null,
            submittedAt: d.submittedAtLabel,
            participationId: `part-${d.id}`,
            projectId: 'p1',
            projectTitle: d.projectTitle,
            studentUsername: d.studentUsername,
            studentDisplayName: d.studentDisplayName,
            review: null,
          },
        })
      }
      return api<{ submission: Submission }>(
        `/company/submissions/${submissionId}`,
      )
    },
    enabled: Boolean(submissionId),
  })

  const submission = queryData?.submission ?? null
  const errorMessage = error instanceof ApiError ? error.message : error ? 'Could not load submission.' : null

  useEffect(() => {
    if (submission?.review && !formInitialized) {
      setRating(String(submission.review.rating))
      setPraise1(submission.review.praise1)
      setImprovement(submission.review.improvement)
      setPraise2(submission.review.praise2)
      setFormInitialized(true)
    }
  }, [submission, formInitialized])

  const preview = useMemo(() => {
    const parts = [praise1, improvement, praise2]
      .map((p) => p.trim())
      .filter(Boolean)
    return parts.join(' ')
  }, [praise1, improvement, praise2])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!submissionId) return
    setSaving(true)
    try {
      if (USE_DUMMY_DATA) {
        toast.success('Review submitted (demo).')
        return
      }
      await api(`/submissions/${submissionId}/review`, {
        method: 'POST',
        body: JSON.stringify({
          rating: Number(rating),
          praise1: praise1.trim(),
          improvement: improvement.trim(),
          praise2: praise2.trim(),
        }),
      })
      toast.success('Review submitted. The student can approve the comment.')
      setFormInitialized(false)
      void qc.invalidateQueries({ queryKey: ['company-review', submissionId] })
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not save review.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function markPaid() {
    if (!submission?.participationId) return
    setMarking(true)
    try {
      await api(`/company/participations/${submission.participationId}/mark-paid`, { method: 'POST' })
      toast.success('Payment marked as sent. The student will confirm receipt.')
      void qc.invalidateQueries({ queryKey: ['company-review', submissionId] })
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not mark as paid.')
    } finally {
      setMarking(false)
    }
  }

  function currencySymbol(cur: string | null | undefined) {
    if (cur === 'EUR') return '€'
    if (cur === 'GBP') return '£'
    return '$'
  }

  return (
    <AppShell>
      <PageHeader
        title="Review submission"
        description="Submission first, then sandwich feedback and a whole-number rating from 5–10."
        actions={
          <Button
            variant="tertiary"
            type="button"
            onClick={() =>
              navigate(
                submission
                  ? `/company/projects/${submission.projectId}/submissions`
                  : '/company',
              )
            }
          >
            ← Back
          </Button>
        }
      />

      {errorMessage ? (
        <Alert variant="danger" title="Something went wrong" className="mt-6">
          {errorMessage}
        </Alert>
      ) : null}

      {loading ? (
        <DetailSkeleton />
      ) : (
        <>
          <section className="mt-8 max-w-3xl animate-page-in space-y-3 rounded-lg border border-line bg-surface p-4 md:p-6">
            <h2 className="text-lg font-semibold text-ink">Student work</h2>
            {submission ? (
              <>
                <div className="flex flex-col gap-1 text-sm text-ink-muted sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-3 sm:gap-y-1">
                  <p className="min-w-0 break-words font-medium text-ink">
                    {submission.studentDisplayName} (@
                    {submission.studentUsername})
                  </p>
                  <p className="min-w-0 break-words">{submission.projectTitle}</p>
                  {formatSubmittedAt(submission.submittedAt) ? (
                    <p className="break-words">
                      {formatSubmittedAt(submission.submittedAt)}
                    </p>
                  ) : null}
                </div>
                {submission.text ? (
                  <p className="whitespace-pre-wrap text-ink">{submission.text}</p>
                ) : null}
                {submission.link ? (
                  <a
                    href={submission.link}
                    className="break-all text-teal underline-offset-2 hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open linked work
                  </a>
                ) : null}
                {submission.files && submission.files.length > 0 ? (
                  <div className="mt-3">
                    <SubmissionFileList
                      files={submission.files}
                      showDownload
                      defaultOpen
                    />
                  </div>
                ) : null}
              </>
            ) : (
              <p className="text-ink-muted">Submission not found.</p>
            )}
          </section>

          {submission?.review ? (
            <Alert variant="success" title="Already reviewed" className="mt-8 max-w-3xl">
              Rating {submission.review.rating}/10. You can update the sandwich
              feedback below if needed.
            </Alert>
          ) : null}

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
              label="Praise again"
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
              Students approve reviews before anything appears on a public
              profile.
            </Alert>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Submit review'}
            </Button>
          </form>

          {submission?.isPaid && submission.review ? (
            <section className="mt-8 max-w-3xl rounded-lg border border-line bg-surface p-4 md:p-6 space-y-3">
              <h2 className="text-lg font-semibold text-ink">Payment</h2>
              <p className="text-sm text-ink-muted">
                {currencySymbol(submission.currency)}{submission.compensationAmount} · {submission.currency ?? 'USD'}
              </p>
              {submission.paymentStatus === 'pending' ? (
                <div>
                  <p className="text-sm text-ink-muted mb-3">
                    Once you have sent payment to the student outside 12 Star, mark it as sent here.
                  </p>
                  <Button type="button" onClick={markPaid} disabled={marking}>
                    {marking ? 'Marking…' : 'Mark as paid'}
                  </Button>
                </div>
              ) : submission.paymentStatus === 'marked_paid' ? (
                <Alert variant="info" title="Awaiting confirmation">
                  Waiting for the student to confirm they received the payment.
                </Alert>
              ) : submission.paymentStatus === 'confirmed' ? (
                <Chip tone="success">Payment confirmed</Chip>
              ) : null}
            </section>
          ) : null}
        </>
      )}
    </AppShell>
  )
}
