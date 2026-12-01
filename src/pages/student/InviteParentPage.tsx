import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { useConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { SlideOver } from '../../components/ui/SlideOver'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { ListSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'

type PendingInvite = {
  id: string
  parentEmail: string
  createdAt: string
  expiresAt: string
  status: 'pending'
}

type Guardian = {
  linkId: string
  parentId: string
  email: string
  username: string
  linkedAt: string
  status: 'linked'
  unlinkRequestStatus?: 'pending' | null
}

export function InviteParentPage() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [inviteUrl, setInviteUrl] = useState<string | null>(null)
  const [parentExists, setParentExists] = useState(false)
  const [invites, setInvites] = useState<PendingInvite[]>([])
  const [guardians, setGuardians] = useState<Guardian[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [actingId, setActingId] = useState<string | null>(null)
  const [unlinkTarget, setUnlinkTarget] = useState<Guardian | null>(null)
  const [unlinkReason, setUnlinkReason] = useState('')
  const [unlinkSubmitting, setUnlinkSubmitting] = useState(false)
  const { ask, dialog: confirmDialog } = useConfirmDialog()

  const load = useCallback(async () => {
    setLoadingList(true)
    try {
      const data = await api<{
        invites: PendingInvite[]
        guardians: Guardian[]
      }>('/me/invitations')
      setInvites(data.invites)
      setGuardians(data.guardians)
      setError(null)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not load parent invites.',
      )
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const parentEmail = String(fd.get('parentEmail') ?? '').trim()
    if (!parentEmail) return

    ask({
      title: 'Send parent invite?',
      description: (
        <>
          An invite will be emailed to <strong>{parentEmail}</strong>. They will
          be able to link as your parent/guardian.
        </>
      ),
      confirmLabel: 'Send invite',
      onConfirm: async () => {
        setError(null)
        setFlash(null)
        setInviteUrl(null)
        setParentExists(false)
        setPending(true)
        try {
          const res = await api<{
            inviteUrl: string
            parentAccountExists?: boolean
          }>('/me/invitations', {
            method: 'POST',
            body: JSON.stringify({ parentEmail }),
          })
          setInviteUrl(res.inviteUrl)
          setParentExists(Boolean(res.parentAccountExists))
          toast.success({
            title: 'Invite sent',
            message: res.parentAccountExists
              ? `${parentEmail} already has an account and can accept from their dashboard.`
              : `Invite emailed to ${parentEmail}.`,
          })
          form.reset()
          await load()
        } catch (err) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Could not send invite. Try again.'
          setError(message)
          toast.error(message)
        } finally {
          setPending(false)
        }
      },
    })
  }

  function withdrawInvite(id: string, email: string) {
    ask({
      title: 'Withdraw this invite?',
      description: (
        <>
          <strong>{email}</strong> will no longer be able to accept this invite
          link.
        </>
      ),
      confirmLabel: 'Withdraw invite',
      tone: 'danger',
      onConfirm: async () => {
        setActingId(id)
        setError(null)
        setFlash(null)
        try {
          const res = await api<{ next: string }>(`/me/invitations/${id}`, {
            method: 'DELETE',
          })
          setFlash(res.next)
          toast.success(res.next)
          setInvites((prev) => prev.filter((i) => i.id !== id))
        } catch (err) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Could not withdraw invite.'
          setError(message)
          toast.error(message)
        } finally {
          setActingId(null)
        }
      },
    })
  }

  function openUnlinkDrawer(guardian: Guardian) {
    setUnlinkTarget(guardian)
    setUnlinkReason('')
  }

  function closeUnlinkDrawer() {
    if (unlinkSubmitting) return
    setUnlinkTarget(null)
    setUnlinkReason('')
  }

  async function submitUnlinkRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!unlinkTarget) return
    const targetParentId = unlinkTarget.parentId
    const trimmedReason = unlinkReason.trim()
    setUnlinkSubmitting(true)
    setError(null)
    setFlash(null)
    try {
      const res = await api<{ next?: string }>(
        `/me/parent-links/${targetParentId}/unlink-request`,
        {
          method: 'POST',
          body: JSON.stringify(trimmedReason ? { reason: trimmedReason } : {}),
        },
      )
      const message =
        res.next ||
        'Removal request submitted. An admin will review and complete it.'
      toast.success(message)
      setGuardians((prev) =>
        prev.map((g) =>
          g.parentId === targetParentId
            ? { ...g, unlinkRequestStatus: 'pending' }
            : g,
        ),
      )
      setUnlinkTarget(null)
      setUnlinkReason('')
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not submit removal request.'
      setError(message)
      toast.error(message)
    } finally {
      setUnlinkSubmitting(false)
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="Invite a parent"
        description="Send a secure link so your parent or guardian can join and approve projects. Under 18s need this before starting most projects."
        actions={
          <Button variant="secondary" to="/dashboard">
            Back home
          </Button>
        }
      />

      <form
        className="mt-8 max-w-lg animate-page-in space-y-4 rounded-lg border border-line bg-surface p-5 md:p-6"
        noValidate
        onSubmit={(e) => void onSubmit(e)}
      >
        {error ? (
          <Alert variant="danger" title="Something went wrong">
            {error}
          </Alert>
        ) : null}
        {flash ? (
          <Alert variant="success" title="Updated">
            {flash}
          </Alert>
        ) : null}
        {inviteUrl ? (
          <Alert variant="success" title="Invite sent">
            {parentExists ? (
              <p>
                That parent already has an account. They’ll see the request on
                their dashboard (and in email) to accept or decline.
              </p>
            ) : (
              <p>We emailed the invite. You can also share this link:</p>
            )}
            <p className="mt-2 break-all font-medium text-ink">{inviteUrl}</p>
          </Alert>
        ) : null}

        <Input
          label="Parent / guardian email"
          name="parentEmail"
          type="email"
          required
          autoComplete="email"
          helperText="If they already have a parent account, they’ll accept from their dashboard. New parents register with this same email."
        />
        <Button type="submit" loading={pending}>
          {pending ? 'Sending…' : 'Send invite'}
        </Button>
      </form>

      <section className="mt-10 max-w-2xl">
        <h2 className="text-lg font-semibold text-ink">Your parents & invites</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Pending invites can be withdrawn. Linked guardians can be removed if
          you need to change who can approve for you.
        </p>

        {loadingList ? (
          <ListSkeleton count={3} />
        ) : null}

        {!loadingList && invites.length === 0 && guardians.length === 0 ? (
          <EmptyState
            className="mt-4"
            title="No parents invited yet"
            description="Send an invite above. Pending and linked guardians will show here."
          />
        ) : null}

        {guardians.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {guardians.map((g) => (
              <li key={g.linkId}>
                <article className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3">
                  <div>
                    <p className="font-medium text-ink">{g.email}</p>
                    <p className="text-sm text-ink-muted">@{g.username}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone="success">Linked</Chip>
                    {g.unlinkRequestStatus === 'pending' ? (
                      <Chip tone="waiting">
                        Removal requested · pending admin review
                      </Chip>
                    ) : (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => openUnlinkDrawer(g)}
                      >
                        Request removal
                      </Button>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : null}

        {invites.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {invites.map((inv) => (
              <li key={inv.id}>
                <article className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3">
                  <div>
                    <p className="font-medium text-ink">{inv.parentEmail}</p>
                    <p className="text-sm text-ink-muted">
                      Expires {new Date(inv.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Chip tone="waiting">Pending</Chip>
                    <Button
                      type="button"
                      variant="secondary"
                      loading={actingId === inv.id}
                      onClick={() =>
                        withdrawInvite(inv.id, inv.parentEmail)
                      }
                    >
                      Withdraw
                    </Button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      <SlideOver
        open={Boolean(unlinkTarget)}
        onClose={closeUnlinkDrawer}
        title="Request guardian removal"
        description={
          unlinkTarget ? (
            <>
              Request to unlink <strong>{unlinkTarget.email}</strong> (@
              {unlinkTarget.username}) from your account.
            </>
          ) : null
        }
        size="md"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={unlinkSubmitting}
              onClick={closeUnlinkDrawer}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="guardian-unlink-request-form"
              loading={unlinkSubmitting}
            >
              Submit removal request
            </Button>
          </>
        }
      >
        <form
          id="guardian-unlink-request-form"
          className="space-y-4"
          onSubmit={(e) => void submitUnlinkRequest(e)}
        >
          <p className="text-sm text-ink-muted">
            For your safety, guardian removals are reviewed by an administrator.
            Once you submit this request, our team will review it and complete
            the unlink for you.
          </p>
          <Textarea
            label="Reason (optional)"
            name="reason"
            value={unlinkReason}
            onChange={(e) => setUnlinkReason(e.target.value)}
            placeholder="Share why you’d like this guardian removed…"
            helperText="Optional, but helpful for the admin reviewing your request."
          />
        </form>
      </SlideOver>
      {confirmDialog}
    </AppShell>
  )
}
