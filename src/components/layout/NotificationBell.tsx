import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { BellIcon } from '@phosphor-icons/react'
import { api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { cn } from '../../lib/cn'

type NotificationItem = {
  id: string
  type: string
  payload: { title?: string; body?: string; href?: string }
  readAt: string | null
  createdAt: string
}

type NotificationsResponse = {
  unreadCount: number
  notifications: NotificationItem[]
}

const EMPTY: NotificationsResponse = { unreadCount: 0, notifications: [] }

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const qc = useQueryClient()

  const { data = EMPTY, isFetching } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api<NotificationsResponse>('/me/notifications?limit=20'),
    enabled: !USE_DUMMY_DATA,
    refetchInterval: 60_000,
    staleTime: 30_000,
  })

  const items = data.notifications
  const unreadCount = data.unreadCount

  useEffect(() => {
    if (!open) return
    function onPointerDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  async function markRead(id: string) {
    try {
      await api(`/me/notifications/${id}/read`, { method: 'POST' })
      qc.setQueryData<NotificationsResponse>(['notifications'], (old) =>
        old
          ? {
              unreadCount: Math.max(0, old.unreadCount - 1),
              notifications: old.notifications.map((n) =>
                n.id === id
                  ? { ...n, readAt: n.readAt ?? new Date().toISOString() }
                  : n,
              ),
            }
          : old,
      )
    } catch {
      // ignore
    }
  }

  async function markAll() {
    try {
      await api('/me/notifications/read-all', { method: 'POST', body: '{}' })
      qc.setQueryData<NotificationsResponse>(['notifications'], (old) =>
        old
          ? {
              unreadCount: 0,
              notifications: old.notifications.map((n) => ({
                ...n,
                readAt: n.readAt ?? new Date().toISOString(),
              })),
            }
          : old,
      )
    } catch {
      // ignore
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-paper hover:text-ink"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : 'Notifications'
        }
        onClick={() => {
          setOpen((v) => !v)
          if (!open) {
            void qc.invalidateQueries({ queryKey: ['notifications'] })
          }
        }}
      >
        <BellIcon className="h-5 w-5" weight="duotone" />
        {unreadCount > 0 ? (
          <span className="absolute right-1.5 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className={cn(
            'z-50 overflow-hidden rounded-lg border border-line bg-surface shadow-[0_12px_32px_rgba(33,20,58,0.12)] animate-[fadeRise_200ms_ease-out]',
            'fixed inset-x-4 top-[3.75rem] w-auto',
            'md:absolute md:inset-x-auto md:right-0 md:top-auto md:mt-2 md:w-[min(22rem,calc(100vw-2rem))]',
          )}
        >
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <p className="text-sm font-semibold text-ink">Notifications</p>
            {unreadCount > 0 ? (
              <button
                type="button"
                className="text-xs font-semibold text-brand hover:underline"
                onClick={() => void markAll()}
              >
                Mark all read
              </button>
            ) : null}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {isFetching && items.length === 0 ? (
              <li className="px-3 py-6 text-center text-sm text-ink-muted">
                Loading…
              </li>
            ) : items.length === 0 ? (
              <li className="px-3 py-6 text-center text-sm text-ink-muted">
                You're all caught up.
              </li>
            ) : (
              items.map((n) => {
                const title = n.payload?.title || n.type
                const body = n.payload?.body || ''
                const href = n.payload?.href
                const unread = !n.readAt
                const content = (
                  <>
                    <p
                      className={cn(
                        'text-sm text-ink',
                        unread ? 'font-semibold' : 'font-medium',
                      )}
                    >
                      {title}
                    </p>
                    {body ? (
                      <p className="mt-0.5 text-xs text-ink-muted">{body}</p>
                    ) : null}
                    <p className="mt-1 text-[11px] text-ink-subtle">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </>
                )
                return (
                  <li
                    key={n.id}
                    className={cn(
                      'border-b border-line last:border-0',
                      unread && 'bg-accent-subtle/40',
                    )}
                  >
                    {href ? (
                      <Link
                        role="menuitem"
                        to={href}
                        className="block px-3 py-2.5 hover:bg-paper"
                        onClick={() => {
                          void markRead(n.id)
                          setOpen(false)
                        }}
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        role="menuitem"
                        type="button"
                        className="block w-full px-3 py-2.5 text-left hover:bg-paper"
                        onClick={() => void markRead(n.id)}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                )
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
