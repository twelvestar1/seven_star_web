import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  EyeIcon,
  PaperPlaneTiltIcon,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { DetailSkeleton } from '../../components/ui/PageSkeletons'
import { ReadMore } from '../../components/ui/ReadMore'
import { SubmissionFileList } from '../../components/files/SubmissionFilePreview'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { formatSubmittedAt } from '../../lib/dates'
import { getDummySubmission } from '../../data/dummy'
import type { SubmissionFile } from '../../lib/submissionFiles'

const RATINGS = [5, 6, 7, 8, 9, 10] as const

function ratingLabel(n: number): string {
  if (n <= 5) return 'Needs improvement'
  if (n === 6) return 'Below average'
  if (n === 7) return 'Good work'
  if (n === 8) return 'Very good work'
  if (n === 9) return 'Excellent work'
  return 'Exceptional'
}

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
  studentPictureUrl?: string | null
  studentAge?: number | null
  studentMajor?: string | null
  studentStrengths?: string | null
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
  const [rating, setRating] = useState(8)
  const [praise1, setPraise1] = useState('')
  const [improvement, setImprovement] = useState('')
  const [praise2, setPraise2] = useState('')
  const [saving, setSaving] = useState(false)
  const [marking, setMarking] = useState(false)
  const [formInitialized, setFormInitialized] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  const {
    data: queryData,
    error,
    isLoading: loading,
  } = useQuery({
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
  const errorMessage =
    error instanceof ApiError
      ? error.message
      : error
        ? 'Could not load submission.'
        : null

  useEffect(() => {
    if (submission?.review && !formInitialized) {
      setRating(submission.review.rating)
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
          rating,
          praise1: praise1.trim(),
          improvement: improvement.trim(),
          praise2: praise2.trim(),
        }),
      })
      toast.success('Review submitted. The student can approve the comment.')
      setFormInitialized(false)
      void qc.invalidateQueries({
        queryKey: ['company-review', submissionId],
      })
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
      await api(
        `/company/participations/${submission.participationId}/mark-paid`,
        { method: 'POST' },
      )
      toast.success(
        'Payment marked as sent. The student will confirm receipt.',
      )
      void qc.invalidateQueries({
        queryKey: ['company-review', submissionId],
      })
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not mark as paid.',
      )
    } finally {
      setMarking(false)
    }
  }

  function currencySymbol(cur: string | null | undefined) {
    if (cur === 'EUR') return '€'
    if (cur === 'GBP') return '£'
    return '$'
  }

  const fileCount = submission?.files?.length ?? 0

  return (
    <AppShell>
      <PageHeader
        title="Review student work"
        description="Evaluate the submission and share constructive feedback."
        actions={
          <div className="flex items-center gap-3">
            {submission?.review ? (
              <Chip tone="success">Reviewed</Chip>
            ) : (
              <Chip tone="waiting">Awaiting review</Chip>
            )}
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
          </div>
        }
      />

      {errorMessage ? (
        <Alert variant="danger" title="Something went wrong" className="mt-6">
          {errorMessage}
        </Alert>
      ) : null}

      {loading ? (
        <DetailSkeleton />
      ) : submission ? (
        <div className="mt-8 max-w-3xl animate-page-in space-y-8">
          {/* ── Student card ── */}
          <section className="rounded-xl border border-line bg-surface p-5">
            <div className="flex items-start gap-4">
              <Avatar
                src={submission.studentPictureUrl}
                name={submission.studentDisplayName}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-ink">
                      {submission.studentDisplayName}
                    </h2>
                    <p className="text-sm text-ink-muted">
                      Student
                      {submission.studentMajor
                        ? ` · ${submission.studentMajor}`
                        : ''}
                    </p>
                  </div>
                  <Chip tone="active">Submitted</Chip>
                </div>
              </div>
            </div>

            {/* Submission content */}
            <div className="mt-5 border-t border-line pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                Project submission
              </p>
              <h3 className="mt-1 font-semibold text-ink">
                {submission.projectTitle}
              </h3>
              <p className="mt-0.5 text-sm text-ink-muted">
                {formatSubmittedAt(submission.submittedAt)}
                {fileCount > 0
                  ? ` · ${fileCount} ${fileCount === 1 ? 'attachment' : 'attachments'}`
                  : ''}
              </p>

              {submission.text ? (
                <div className="mt-3 rounded-lg border border-line bg-ground p-4">
                  <ReadMore lines={5} className="text-sm text-ink">
                    {submission.text}
                  </ReadMore>
                </div>
              ) : null}

              {submission.link ? (
                <a
                  href={submission.link}
                  className="mt-3 inline-block break-all text-sm text-teal underline-offset-2 hover:underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  {submission.link} ↗
                </a>
              ) : null}

              {submission.files && submission.files.length > 0 ? (
                <div className="mt-4">
                  <SubmissionFileList
                    files={submission.files}
                    showDownload
                    defaultOpen={false}
                  />
                </div>
              ) : null}
            </div>
          </section>

          {/* ── Review form ── */}
          <form onSubmit={onSubmit} className="space-y-8">
            {/* 1. Rating */}
            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-ink">
                1. Overall project rating
              </h2>
              <p className="text-sm text-ink-muted">
                How would you rate the quality of this student's work?
              </p>

              <div className="grid grid-cols-6 gap-2">
                {RATINGS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className={`rounded-lg border py-3 text-center text-lg font-bold transition-colors ${
                      rating === n
                        ? 'border-brand bg-brand text-white'
                        : 'border-line bg-surface text-ink hover:border-ink-subtle'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>

              <div className="flex justify-between text-xs text-ink-muted">
                <span>5 · Needs improvement</span>
                <span>10 · Exceptional</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-line bg-surface px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Selected score
                  </p>
                  <p className="text-xs text-ink-muted">{ratingLabel(rating)}</p>
                </div>
                <p className="text-3xl font-bold text-ink">
                  {rating}
                  <span className="text-lg font-normal text-ink-muted">
                    /10
                  </span>
                </p>
              </div>
            </section>

            <hr className="border-line" />

            {/* 2. What they did well */}
            <section className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success/15 text-xs font-bold text-success">
                  02
                </span>
                <h2 className="font-semibold text-ink">What they did well</h2>
              </div>
              <p className="text-sm text-ink-muted">
                Highlight specific strengths and achievements.
              </p>
              <Textarea
                label="What they did well"
                hideLabel
                name="praise1"
                required
                rows={3}
                value={praise1}
                onChange={(e) => setPraise1(e.target.value)}
                placeholder="Describe what the student did particularly well..."
              />
            </section>

            {/* 3. Area for improvement */}
            <section className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-warning/15 text-xs font-bold text-warning">
                  03
                </span>
                <h2 className="font-semibold text-ink">
                  Area for improvement
                </h2>
              </div>
              <p className="text-sm text-ink-muted">
                Offer one constructive and actionable suggestion.
              </p>
              <Textarea
                label="Area for improvement"
                hideLabel
                name="improvement"
                required
                rows={3}
                value={improvement}
                onChange={(e) => setImprovement(e.target.value)}
                placeholder="What could the student improve next time?"
              />
            </section>

            {/* 4. Encouragement */}
            <section className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-info/15 text-xs font-bold text-info">
                  04
                </span>
                <h2 className="font-semibold text-ink">Encouragement</h2>
              </div>
              <p className="text-sm text-ink-muted">
                End with something positive about their potential.
              </p>
              <Textarea
                label="Encouragement"
                hideLabel
                name="praise2"
                required
                rows={3}
                value={praise2}
                onChange={(e) => setPraise2(e.target.value)}
                placeholder="Leave the student with encouragement..."
              />
            </section>

            {/* Review visibility */}
            <section className="rounded-lg border border-line bg-surface p-4">
              <div className="flex items-start gap-3">
                <EyeIcon className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" />
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Review visibility
                  </h3>
                  <p className="mt-1 text-sm text-ink-muted">
                    The student will receive this feedback and must approve it
                    before it appears on their public career profile.
                  </p>
                  <div className="mt-2">
                    <Chip tone="waiting">Pending student approval</Chip>
                  </div>
                </div>
              </div>
            </section>

            {/* Preview toggle */}
            {preview ? (
              <div>
                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className="text-sm font-semibold text-teal hover:text-teal/80"
                >
                  {showPreview
                    ? '▾ Hide combined preview'
                    : '▸ Preview combined feedback'}
                </button>
                {showPreview ? (
                  <div className="mt-2 rounded-lg border border-line bg-ground p-4 text-sm text-ink">
                    {preview}
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Submit */}
            <div className="space-y-2">
              <Button
                type="submit"
                className="w-full"
                disabled={saving}
              >
                <PaperPlaneTiltIcon
                  className="mr-2 h-5 w-5"
                  weight="fill"
                />
                {saving
                  ? 'Saving…'
                  : submission.review
                    ? 'Update review'
                    : 'Submit review'}
              </Button>
              <p className="text-center text-xs text-ink-muted">
                Review your feedback before submitting it to the student.
              </p>
            </div>
          </form>

          {/* ── Payment ── */}
          {submission.isPaid && submission.review ? (
            <section className="rounded-xl border border-line bg-surface p-5 space-y-3">
              <h2 className="text-lg font-semibold text-ink">Payment</h2>
              <p className="text-2xl font-bold text-ink">
                {currencySymbol(submission.currency)}
                {submission.compensationAmount}{' '}
                <span className="text-base font-normal text-ink-muted">
                  {submission.currency ?? 'USD'}
                </span>
              </p>
              {submission.paymentStatus === 'pending' ? (
                <div>
                  <p className="mb-3 text-sm text-ink-muted">
                    Send payment to the student outside 12 Star, then mark it
                    here.
                  </p>
                  <Button type="button" onClick={markPaid} disabled={marking}>
                    {marking ? 'Marking…' : 'Mark as paid'}
                  </Button>
                </div>
              ) : submission.paymentStatus === 'marked_paid' ? (
                <Chip tone="waiting">Awaiting student confirmation</Chip>
              ) : submission.paymentStatus === 'confirmed' ? (
                <Chip tone="success">Payment confirmed</Chip>
              ) : null}
            </section>
          ) : null}
        </div>
      ) : (
        <p className="mt-8 text-ink-muted">Submission not found.</p>
      )}
    </AppShell>
  )
}
