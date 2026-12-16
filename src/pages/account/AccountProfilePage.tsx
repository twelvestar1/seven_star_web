import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CameraIcon,
  CurrencyDollarIcon,
  EnvelopeSimpleIcon,
  ShieldCheckIcon,
  UserCircleIcon,
  WalletIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { ProfileSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api, apiUpload } from '../../lib/api'
import {
  PROFILE_IMAGE_ACCEPT,
  previewUrlForFile,
  revokePreviewUrl,
  validateProfileImage,
} from '../../lib/localFiles'
import { roleLabel, type UserRole } from '../../lib/roles'
import { useAuth } from '../../lib/auth'
import { PremiumBadge } from '../../components/ui/PremiumBadge'

type Earnings = {
  totalEarned: number
  totalPending: number
  awaitingConfirmation: number
}

type ProfilePayload = {
  user: {
    id: string
    username: string
    email: string
    role: string
    status: string
    emailVerifiedAt?: string | null
    createdAt?: string
  }
  profile: Record<string, unknown> | null
  pictureUrl: string | null
  earnings?: Earnings
}

type Blocker = { code: string; message: string; href?: string }

type DeletionStatus = {
  eligible: boolean
  role: string
  isUnder18: boolean
  blockers: Blocker[]
  pending: {
    requestId: string
    status: 'pending_parent' | 'scheduled'
    dueAt: string
    requestedBy: 'self' | 'parent'
  } | null
  staffAccount?: boolean
}

export function AccountProfilePage() {
  const { user } = useAuth()
  const [mutationError, setMutationError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null)
  const [pendingPhotoUrl, setPendingPhotoUrl] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const pendingPhotoUrlRef = useRef<string | null>(null)
  pendingPhotoUrlRef.current = pendingPhotoUrl
  const qc = useQueryClient()

  useEffect(() => {
    return () => revokePreviewUrl(pendingPhotoUrlRef.current)
  }, [])

  const { data, isLoading: loading, error: queryError } = useQuery({
    queryKey: ['account-profile'],
    queryFn: () => api<ProfilePayload>('/me/profile'),
  })

  const errorMsg = mutationError
    ?? (queryError instanceof ApiError
      ? queryError.message
      : queryError
        ? 'Could not load profile.'
        : null)

  async function onSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!user) return
    const fd = new FormData(e.currentTarget)
    setSaving(true)
    try {
      let body: Record<string, unknown> = {}
      if (user.role === 'student') {
        body = {
          displayName: String(fd.get('displayName') ?? '').trim(),
          major: String(fd.get('major') ?? '').trim() || null,
          strengths: String(fd.get('strengths') ?? '').trim() || null,
          lastCreativeProject:
            String(fd.get('lastCreativeProject') ?? '').trim() || null,
        }
      } else if (user.role === 'parent') {
        body = {
          displayName: String(fd.get('displayName') ?? '').trim(),
        }
      } else if (user.role === 'company') {
        body = {
          companyName: String(fd.get('companyName') ?? '').trim(),
          website: String(fd.get('website') ?? '').trim() || null,
          details: String(fd.get('details') ?? '').trim() || null,
        }
      }
      if (pendingPhoto) {
        setUploading(true)
        const photoFd = new FormData()
        photoFd.append('file', pendingPhoto)
        const photoRes = await apiUpload<{ pictureUrl: string }>(
          '/me/profile/picture',
          photoFd,
        )
        qc.setQueryData<ProfilePayload>(['account-profile'], (prev) =>
          prev ? { ...prev, pictureUrl: photoRes.pictureUrl } : prev,
        )
        revokePreviewUrl(pendingPhotoUrl)
        setPendingPhoto(null)
        setPendingPhotoUrl(null)
        setUploading(false)
      }
      const res = await api<ProfilePayload>('/me/profile', {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
      qc.setQueryData(['account-profile'], res)
      setMutationError(null)
      toast.success('Profile saved.')
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not save profile.'
      setMutationError(message)
      toast.error(message)
    } finally {
      setUploading(false)
      setSaving(false)
    }
  }

  function onPickPicture(file: File | undefined) {
    if (!file) return
    const problem = validateProfileImage(file)
    if (problem) {
      toast.error(problem)
      if (fileRef.current) fileRef.current.value = ''
      return
    }
    revokePreviewUrl(pendingPhotoUrl)
    setPendingPhoto(file)
    setPendingPhotoUrl(previewUrlForFile(file))
    if (fileRef.current) fileRef.current.value = ''
  }

  const role = user?.role
  const display =
    role === 'company'
      ? String(data?.profile?.company_name ?? data?.user.username ?? '')
      : String(
          data?.profile?.display_name ??
            data?.user.username ??
            user?.username ??
            '',
        )
  const photoLabel = role === 'company' ? 'Company logo' : 'Profile photo'

  return (
    <AppShell>
      <PageHeader
        title="Your profile"
        description="Manage your account details and preferences."
      />

      {errorMsg ? (
        <Alert variant="danger" title="Something went wrong" className="mt-6">
          {errorMsg}
        </Alert>
      ) : null}

      {loading ? (
        <ProfileSkeleton />
      ) : data ? (
        <div className="mt-6 animate-page-in space-y-6">
          {/* Identity card */}
          <div className="rounded-xl border border-line bg-surface p-6 md:p-8">
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
              <div className="relative shrink-0">
                <Avatar
                  src={pendingPhotoUrl ?? data.pictureUrl}
                  name={display}
                  size="lg"
                />
                <button
                  type="button"
                  disabled={uploading || saving}
                  onClick={() => fileRef.current?.click()}
                  className="absolute -bottom-1 -right-1 grid size-8 place-items-center rounded-full border-2 border-surface bg-brand text-white shadow-sm transition-transform hover:scale-105 active:scale-95"
                  aria-label={`Change ${photoLabel.toLowerCase()}`}
                >
                  <CameraIcon size={14} weight="bold" />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept={PROFILE_IMAGE_ACCEPT}
                  className="hidden"
                  onChange={(e) => onPickPicture(e.target.files?.[0])}
                />
              </div>

              <div className="min-w-0 flex-1 text-center sm:text-left">
                <h2 className="truncate font-display text-xl font-semibold text-ink sm:text-2xl">
                  {display}
                </h2>
                <p className="mt-1 text-sm text-ink-muted">@{data.user.username}</p>
                {pendingPhoto ? (
                  <p className="mt-1 text-xs text-ink-muted">
                    New {photoLabel.toLowerCase()} is ready. Save profile to
                    upload it.
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <Chip tone={data.user.status === 'active' ? 'success' : data.user.status === 'pending_deletion' ? 'danger' : 'waiting'}>
                    {data.user.status === 'pending_deletion' ? 'pending deletion' : data.user.status}
                  </Chip>
                  <Chip>{roleLabel(data.user.role as UserRole)}</Chip>
                  {user?.isPremium ? <PremiumBadge size="sm" /> : null}
                  {role === 'company' && data.profile?.verification_status ? (
                    <Chip
                      tone={
                        data.profile.verification_status === 'approved'
                          ? 'success'
                          : 'waiting'
                      }
                    >
                      {String(data.profile.verification_status)}
                    </Chip>
                  ) : null}
                </div>
              </div>
            </div>

            <dl className="mt-6 grid gap-4 border-t border-line pt-6 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-start gap-3">
                <EnvelopeSimpleIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" aria-hidden />
                <div className="min-w-0">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                    Email
                  </dt>
                  <dd className="mt-0.5 truncate font-medium text-ink">
                    {data.user.email}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" aria-hidden />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                    Email verified
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {data.user.emailVerifiedAt ? 'Yes' : 'Not yet'}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <UserCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" aria-hidden />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                    Member since
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {data.user.createdAt
                      ? new Date(data.user.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '-'}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Wallet card — students only */}
          {role === 'student' && data.earnings ? (
            <div className="rounded-xl border border-line bg-surface p-6 md:p-8">
              <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                <WalletIcon className="h-4 w-4" aria-hidden />
                Wallet
              </h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border border-success/20 bg-success-subtle/40 px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-success">
                    Total earned
                  </p>
                  <p className="mt-1 flex items-baseline gap-1 font-display text-2xl font-bold text-success">
                    <CurrencyDollarIcon className="h-5 w-5" aria-hidden />
                    {data.earnings.totalEarned.toFixed(2)}
                  </p>
                </div>
                <div className="rounded-lg border border-warning/20 bg-warning-subtle/40 px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-warning">
                    Pending
                  </p>
                  <p className="mt-1 flex items-baseline gap-1 font-display text-2xl font-bold text-warning">
                    <CurrencyDollarIcon className="h-5 w-5" aria-hidden />
                    {data.earnings.totalPending.toFixed(2)}
                  </p>
                </div>
                <div className="rounded-lg border border-line px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                    Awaiting confirmation
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-ink">
                    {data.earnings.awaitingConfirmation}
                  </p>
                </div>
              </div>
              {data.earnings.totalEarned === 0 &&
              data.earnings.totalPending === 0 ? (
                <p className="mt-4 text-sm text-ink-muted">
                  Complete paid projects to start earning. Your balance will
                  appear here.
                </p>
              ) : null}
            </div>
          ) : null}

          {/* Edit profile form */}
          <form
            onSubmit={onSave}
            className="rounded-xl border border-line bg-surface p-6 md:p-8"
          >
            <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-subtle">
              <UserCircleIcon className="h-4 w-4" aria-hidden />
              {role === 'company' ? 'Company details' : 'Profile details'}
            </h3>

            <div className="mt-5 space-y-4">
              {role === 'student' ? (
                <>
                  <Input
                    name="displayName"
                    label="Display name"
                    defaultValue={String(data.profile?.display_name ?? '')}
                    required
                  />
                  <Input
                    name="major"
                    label="Current major / focus"
                    defaultValue={String(data.profile?.major ?? '')}
                  />
                  <Textarea
                    name="strengths"
                    label="Key strengths"
                    defaultValue={String(data.profile?.strengths ?? '')}
                    rows={3}
                  />
                  <Textarea
                    name="lastCreativeProject"
                    label="Most celebrated skill or project"
                    defaultValue={String(
                      data.profile?.last_creative_project ?? '',
                    )}
                    rows={3}
                  />
                </>
              ) : null}

              {role === 'parent' ? (
                <Input
                  name="displayName"
                  label="Display name"
                  defaultValue={String(data.profile?.display_name ?? '')}
                  required
                />
              ) : null}

              {role === 'company' ? (
                <>
                  <Input
                    name="companyName"
                    label="Company name"
                    defaultValue={String(data.profile?.company_name ?? '')}
                    required
                  />
                  <Input
                    name="website"
                    label="Website"
                    type="url"
                    defaultValue={String(data.profile?.website ?? '')}
                  />
                  <Textarea
                    name="details"
                    label="About the company"
                    defaultValue={String(data.profile?.details ?? '')}
                    rows={4}
                  />
                </>
              ) : null}
            </div>

            <div className="mt-6 border-t border-line pt-5">
              <Button type="submit" disabled={saving || uploading}>
                {uploading ? 'Uploading...' : saving ? 'Saving...' : 'Save profile'}
              </Button>
            </div>
          </form>

          {/* Upload hint */}
          <p className="text-center text-xs text-ink-muted">
            {photoLabel}: JPEG, PNG or WebP, max 5 MB. Choose a photo with the
            camera icon, then save your profile to upload it.
          </p>

          {/* Danger zone */}
          <DangerZone />
        </div>
      ) : null}
    </AppShell>
  )
}

function DangerZone() {
  const qc = useQueryClient()
  const [password, setPassword] = useState('')
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const { data: deletion, isLoading } = useQuery({
    queryKey: ['deletion-status'],
    queryFn: () => api<DeletionStatus>('/me/deletion'),
  })

  if (isLoading || !deletion) return null

  if (deletion.staffAccount) return null

  async function onRequestDeletion(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api('/me/deletion', {
        method: 'POST',
        body: JSON.stringify({ password, reason: reason || undefined }),
      })
      setPassword('')
      setReason('')
      setShowForm(false)
      qc.invalidateQueries({ queryKey: ['deletion-status'] })
      toast.success(
        deletion!.isUnder18
          ? 'Deletion request sent. Your parent needs to confirm.'
          : 'Account scheduled for deletion.',
      )
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not request deletion.'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  async function onCancel() {
    setCancelling(true)
    try {
      await api('/me/deletion/cancel', { method: 'POST' })
      qc.invalidateQueries({ queryKey: ['deletion-status'] })
      qc.invalidateQueries({ queryKey: ['account-profile'] })
      toast.success('Deletion cancelled. Your account is active again.')
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not cancel.'
      toast.error(message)
    } finally {
      setCancelling(false)
    }
  }

  if (deletion.pending) {
    const dueDate = deletion.pending.dueAt
      ? new Date(deletion.pending.dueAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : null
    return (
      <div className="rounded-xl border border-danger/30 bg-danger/5 p-6 md:p-8">
        <div className="flex items-start gap-3">
          <WarningCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-danger">
              {deletion.pending.status === 'pending_parent'
                ? 'Deletion awaiting parent confirmation'
                : 'Account scheduled for deletion'}
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              {deletion.pending.status === 'pending_parent'
                ? 'Your deletion request has been sent to your parent for confirmation.'
                : `Your account and data will be permanently deleted on ${dueDate}.`}
            </p>
            <div className="mt-4">
              <Button
                variant="secondary"
                loading={cancelling}
                onClick={onCancel}
              >
                Cancel deletion
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-danger/30 bg-surface p-6 md:p-8">
      <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-danger">
        <WarningCircleIcon className="h-4 w-4" aria-hidden />
        Danger zone
      </h3>

      {deletion.blockers.length > 0 ? (
        <div className="mt-4">
          <p className="text-sm text-ink-muted">
            You have open work that must be resolved before you can delete your
            account:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-ink-muted">
            {deletion.blockers.map((b, i) => (
              <li key={i}>{b.message}</li>
            ))}
          </ul>
        </div>
      ) : !showForm ? (
        <div className="mt-4">
          <p className="text-sm text-ink-muted">
            Permanently delete your account and all associated data. This action
            cannot be undone after the cooling-off period.
          </p>
          {deletion.isUnder18 ? (
            <p className="mt-2 text-sm text-ink-muted">
              Because you are under 18, your parent or guardian will need to
              confirm before the deletion proceeds.
            </p>
          ) : null}
          <div className="mt-4">
            <Button variant="danger" onClick={() => setShowForm(true)}>
              Delete my account
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={onRequestDeletion} className="mt-4 space-y-4">
          <p className="text-sm text-ink-muted">
            Enter your password to confirm. Your account will enter a 30-day
            cooling-off period before permanent deletion.
          </p>
          <Input
            label="Current password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoFocus
          />
          <Textarea
            label="Reason for leaving (optional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            maxLength={500}
          />
          <div className="flex gap-3">
            <Button variant="danger" type="submit" loading={submitting}>
              Confirm deletion
            </Button>
            <Button
              variant="secondary"
              type="button"
              onClick={() => {
                setShowForm(false)
                setPassword('')
                setReason('')
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
