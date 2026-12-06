import { useEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { useConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { ProfileSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'

type Review = {
  id: string
  rating: number
  praise1: string
  improvement: string
  praise2: string
  studentApproved: boolean | null
  reviewedAt: string | null
}

type CareerProject = {
  participationId: string
  projectId: string
  title: string
  field: string
  companyName: string
  showOnPublicProfile: boolean
  review: Review | null
}

type CareerProfile = {
  displayName: string
  username: string
  headline: string | null
  publicSlug: string
  isPublic: boolean
  publicParentApproved: boolean
  publicSuspended: boolean
  needsParentApproval: boolean
  effectivelyPublic: boolean
  shareUrl: string | null
  sharePath: string
  awaitingParent?: boolean
}

type CareerResponse = {
  profile: CareerProfile
  projects: CareerProject[]
  pendingReviewCount: number
}

export function CareerProfilePage() {
  const [mutationError, setMutationError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [headline, setHeadline] = useState('')
  const [slug, setSlug] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const { ask, dialog: confirmDialog } = useConfirmDialog()
  const qc = useQueryClient()
  const initialized = useRef(false)

  const { data, isLoading: loading, error: queryError } = useQuery({
    queryKey: ['career-profile'],
    queryFn: () => api<CareerResponse>('/me/career'),
  })

  useEffect(() => {
    if (data && !initialized.current) {
      initialized.current = true
      setHeadline(data.profile.headline ?? '')
      setSlug(data.profile.publicSlug)
    }
  }, [data])

  const errorMsg = mutationError
    ?? (queryError instanceof ApiError
      ? queryError.message
      : queryError
        ? 'Could not load career profile.'
        : null)

  async function saveSettings(opts?: { isPublic?: boolean }) {
    setSaving(true)
    setMessage(null)
    try {
      const res = await api<{ profile: CareerProfile }>('/me/career', {
        method: 'PATCH',
        body: JSON.stringify({
          headline: headline.trim() || null,
          publicSlug: slug.trim().toLowerCase(),
          ...(opts?.isPublic !== undefined ? { isPublic: opts.isPublic } : {}),
        }),
      })
      qc.setQueryData<CareerResponse>(['career-profile'], (prev) =>
        prev ? { ...prev, profile: { ...prev.profile, ...res.profile } } : prev,
      )
      if (res.profile.awaitingParent) {
        setMessage(
          'Public visibility requested. Waiting for your parent/guardian to approve.',
        )
        toast.info(
          'Public visibility requested. Waiting for your parent/guardian to approve.',
        )
      } else if (res.profile.effectivelyPublic) {
        setMessage('Your public career page is live. Share the link below.')
        toast.success('Your public career page is live.')
      } else if (opts?.isPublic === false) {
        setMessage('Your career page is private again.')
        toast.success('Career page is private again.')
      } else {
        setMessage('Profile settings saved.')
        toast.success('Profile settings saved.')
      }
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not save settings.'
      setMutationError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  function decideReview(reviewId: string, decision: 'approve' | 'decline') {
    ask({
      title:
        decision === 'approve'
          ? 'Approve this review comment?'
          : 'Keep this review private?',
      description:
        decision === 'approve'
          ? 'The company sandwich comment can appear on your career profile where you publish it.'
          : 'The comment stays private and will not show on your public page.',
      confirmLabel:
        decision === 'approve' ? 'Approve comment' : 'Keep private',
      tone: decision === 'decline' ? 'danger' : 'primary',
      onConfirm: async () => {
        setMessage(null)
        try {
          const res = await api<{ next: string }>(
            `/me/reviews/${reviewId}/decision`,
            {
              method: 'POST',
              body: JSON.stringify({ decision }),
            },
          )
          setMessage(res.next)
          toast.success(res.next)
          void qc.invalidateQueries({ queryKey: ['career-profile'] })
        } catch (err) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Could not update review.'
          setMutationError(message)
          toast.error(message)
        }
      },
    })
  }

  function togglePublish(
    participationId: string,
    title: string,
    show: boolean,
  ) {
    ask({
      title: show ? 'Show on public page?' : 'Remove from public page?',
      description: show ? (
        <>
          <strong>{title}</strong> will appear on your public career page when
          it is live.
        </>
      ) : (
        <>
          <strong>{title}</strong> will be hidden from your public career page.
        </>
      ),
      confirmLabel: show ? 'Show publicly' : 'Remove',
      tone: show ? 'primary' : 'danger',
      onConfirm: async () => {
        try {
          await api(`/me/career/projects/${participationId}/publish`, {
            method: 'POST',
            body: JSON.stringify({ showOnPublicProfile: show }),
          })
          toast.success(
            show
              ? `"${title}" will show on your public page.`
              : `"${title}" removed from your public page.`,
          )
          qc.setQueryData<CareerResponse>(['career-profile'], (prev) =>
            prev
              ? {
                  ...prev,
                  projects: prev.projects.map((p) =>
                    p.participationId === participationId
                      ? { ...p, showOnPublicProfile: show }
                      : p,
                  ),
                }
              : prev,
          )
        } catch (err) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Could not update project visibility.'
          setMutationError(message)
          toast.error(message)
        }
      },
    })
  }

  function requestVisibility(makePublic: boolean) {
    ask({
      title: makePublic ? 'Make career page public?' : 'Make career page private?',
      description: makePublic
        ? 'Your public profile may need parent approval if you are under 18. Only the details you choose will be visible.'
        : 'Your public career link will stop working until you make it public again.',
      confirmLabel: makePublic ? 'Continue' : 'Make private',
      tone: makePublic ? 'primary' : 'danger',
      onConfirm: async () => {
        await saveSettings({ isPublic: makePublic })
      },
    })
  }

  const profile = data?.profile

  return (
    <AppShell>
      <PageHeader
        title="Career profile"
        description="Approve reviews, choose what to publish, and share a public link when you are ready."
        actions={
          <Button variant="secondary" to="/career">
            Browse public profiles
          </Button>
        }
      />

      {errorMsg ? (
        <Alert variant="danger" title="Something went wrong" className="mt-6">
          {errorMsg}
        </Alert>
      ) : null}
      {message ? (
        <Alert variant="success" title="Updated" className="mt-6">
          {message}
        </Alert>
      ) : null}

      {loading ? (
        <ProfileSkeleton />
      ) : data ? (
        <>
          <section className="mt-8 max-w-2xl animate-page-in space-y-4 rounded-lg border border-line bg-surface p-4 md:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-ink">
                {profile!.displayName}
              </h2>
              <Chip
                tone={
                  profile!.publicSuspended
                    ? 'danger'
                    : profile!.effectivelyPublic
                      ? 'success'
                      : profile!.isPublic
                        ? 'waiting'
                        : 'neutral'
                }
              >
                {profile!.publicSuspended
                  ? 'Suspended'
                  : profile!.effectivelyPublic
                    ? 'Public'
                    : profile!.isPublic
                      ? 'Awaiting parent'
                      : 'Private'}
              </Chip>
            </div>
            <p className="text-sm text-ink-muted">@{profile!.username}</p>

            <Textarea
              label="Headline"
              name="headline"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Short line about your strengths or interests"
              rows={2}
            />
            <Input
              label="Public profile link"
              name="publicSlug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              helperText={`Appears as /career/${slug || 'your-link'}`}
            />

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                loading={saving}
                onClick={() => void saveSettings()}
              >
                Save settings
              </Button>
              {profile!.effectivelyPublic || profile!.isPublic ? (
                <Button
                  type="button"
                  variant="secondary"
                  loading={saving}
                  onClick={() => requestVisibility(false)}
                >
                  Make private
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  loading={saving}
                  disabled={profile!.publicSuspended}
                  onClick={() => requestVisibility(true)}
                >
                  {profile!.needsParentApproval
                    ? 'Request public page'
                    : 'Make public'}
                </Button>
              )}
            </div>

            {profile!.effectivelyPublic && profile!.shareUrl ? (
              <Alert variant="info" title="Shareable link" className="mt-2">
                <p className="break-all font-medium text-ink">{profile!.shareUrl}</p>
              </Alert>
            ) : null}
          </section>

          <section className="mt-10">
            <h2 className="text-lg font-semibold text-ink">
              Completed projects
              {data.pendingReviewCount > 0
                ? ` · ${data.pendingReviewCount} review${data.pendingReviewCount === 1 ? '' : 's'} to approve`
                : ''}
            </h2>

            {data.projects.length === 0 ? (
              <EmptyState
                className="mt-4"
                title="No completed projects yet"
                description="When a company reviews your work, it appears here with the rating."
                action={<Button to="/student/projects">Browse projects</Button>}
              />
            ) : (
              <ul className="mt-4 space-y-4">
                {data.projects.map((p) => (
                  <li
                    key={p.participationId}
                    className="rounded-lg border border-line bg-surface p-4 md:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-ink">{p.title}</h3>
                        <p className="mt-1 text-sm text-ink-muted">
                          {p.companyName} · {p.field}
                          {p.review ? ` · Rating ${p.review.rating}/10` : ''}
                        </p>
                      </div>
                      <Chip
                        tone={p.showOnPublicProfile ? 'success' : 'neutral'}
                      >
                        {p.showOnPublicProfile ? 'On public page' : 'Private'}
                      </Chip>
                    </div>

                    {p.review ? (
                      <div className="mt-4 space-y-3">
                        <p className="text-sm text-ink-muted">
                          <span className="font-medium text-ink">Review: </span>
                          {p.review.praise1} {p.review.improvement}{' '}
                          {p.review.praise2}
                        </p>
                        {p.review.studentApproved === null ? (
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <Button
                              type="button"
                              onClick={() =>
                                decideReview(p.review!.id, 'approve')
                              }
                            >
                              Approve comment
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() =>
                                decideReview(p.review!.id, 'decline')
                              }
                            >
                              Keep comment private
                            </Button>
                          </div>
                        ) : (
                          <Chip
                            tone={
                              p.review.studentApproved ? 'success' : 'neutral'
                            }
                          >
                            {p.review.studentApproved
                              ? 'Comment approved'
                              : 'Comment private'}
                          </Chip>
                        )}
                      </div>
                    ) : null}

                    <div className="mt-4">
                      <Button
                        type="button"
                        variant="tertiary"
                        onClick={() =>
                          togglePublish(
                            p.participationId,
                            p.title,
                            !p.showOnPublicProfile,
                          )
                        }
                      >
                        {p.showOnPublicProfile
                          ? 'Remove from public page'
                          : 'Show on public page'}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
      {confirmDialog}
    </AppShell>
  )
}
