import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { useAuth } from '../../lib/auth'
import { ProfileSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api, apiUpload } from '../../lib/api'
import { roleLabel, type UserRole } from '../../lib/roles'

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
}

export function AccountProfilePage() {
  const { user } = useAuth()
  const [data, setData] = useState<ProfilePayload | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      const res = await api<ProfilePayload>('/me/profile')
      setData(res)
      setError(null)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not load profile.',
      )
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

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
      const res = await api<ProfilePayload>('/me/profile', {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
      setData(res)
      toast.success('Profile saved.')
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not save profile.'
      setError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  async function onPickPicture(file: File | undefined) {
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await apiUpload<{ pictureUrl: string }>(
        '/me/profile/picture',
        fd,
      )
      setData((prev) =>
        prev ? { ...prev, pictureUrl: res.pictureUrl } : prev,
      )
      toast.success(
        user?.role === 'company' ? 'Logo updated.' : 'Profile photo updated.',
      )
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Upload failed.'
      toast.error(message)
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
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
        description="Account details and photo stored securely for your role."
      />

      {error ? (
        <Alert variant="danger" title="Something went wrong" className="mt-6">
          {error}
        </Alert>
      ) : null}

      {!data ? (
        <ProfileSkeleton />
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <div className="flex flex-col items-start gap-3">
            <Avatar src={data.pictureUrl} name={display} size="lg" />
            <p className="text-sm font-medium text-ink">{photoLabel}</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => void onPickPicture(e.target.files?.[0])}
            />
            <Button
              type="button"
              variant="secondary"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? 'Uploading…' : 'Upload image'}
            </Button>
            <p className="text-xs text-ink-muted">JPEG, PNG or WebP · max 5MB</p>
          </div>

          <div>
            <dl className="mb-8 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-ink-muted">Username</dt>
                <dd className="font-medium text-ink">@{data.user.username}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Role</dt>
                <dd className="font-medium text-ink">
                  {roleLabel(data.user.role as UserRole)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Email</dt>
                <dd className="font-medium text-ink">{data.user.email}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Status</dt>
                <dd className="font-medium capitalize text-ink">
                  {data.user.status}
                </dd>
              </div>
            </dl>

            <form onSubmit={onSave} className="space-y-4">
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
                    label="Last creative project"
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
                  <p className="text-sm text-ink-muted">
                    Verification:{' '}
                    <span className="font-medium capitalize text-ink">
                      {String(data.profile?.verification_status ?? '—')}
                    </span>
                  </p>
                </>
              ) : null}

              <Button type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save profile'}
              </Button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  )
}
