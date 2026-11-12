import { useEffect, useId, useRef, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '../../lib/cn'

export function HamburgerButton({
  open,
  onClick,
  controlsId,
  className,
}: {
  open: boolean
  onClick: () => void
  controlsId: string
  className?: string
}) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-brand/25 bg-surface/95 text-ink shadow-sm backdrop-blur-sm hover:bg-accent-subtle',
        className,
      )}
      aria-expanded={open}
      aria-controls={controlsId}
      aria-label={open ? 'Close menu' : 'Open menu'}
      onClick={onClick}
    >
      <span className="relative block h-3.5 w-5" aria-hidden="true">
        <span
          className={cn(
            'absolute left-0 top-0 h-0.5 w-5 rounded-full bg-current transition-transform duration-200',
            open && 'top-1.5 rotate-45',
          )}
        />
        <span
          className={cn(
            'absolute left-0 top-1.5 h-0.5 w-5 rounded-full bg-current transition-opacity duration-200',
            open && 'opacity-0',
          )}
        />
        <span
          className={cn(
            'absolute left-0 top-3 h-0.5 w-5 rounded-full bg-current transition-transform duration-200',
            open && 'top-1.5 -rotate-45',
          )}
        />
      </span>
    </button>
  )
}

/**
 * Right-side mobile drawer — backdrop, Escape, scroll lock, focus move.
 */
export function MobileDrawer({
  open,
  onClose,
  title,
  children,
  id,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  id?: string
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const autoId = useId()
  const panelId = id ?? `drawer-${autoId}`

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)

    const focusable = panelRef.current?.querySelector<HTMLElement>(
      'a[href], button:not([disabled])',
    )
    focusable?.focus()

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
        aria-label="Close menu"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="absolute inset-y-0 right-0 flex w-[min(100%,20rem)] flex-col border-l border-line bg-surface shadow-sm animate-[drawerIn_200ms_ease-out]"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="font-display text-lg font-semibold text-brand">{title}</p>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-ink-muted hover:bg-paper hover:text-ink"
            aria-label="Close menu"
            onClick={onClose}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto px-3 py-4">
          {children}
        </div>
      </div>
    </div>
  )
}

export function DrawerNavLink({
  to,
  children,
  onNavigate,
  end,
}: {
  to: string
  children: ReactNode
  onNavigate?: () => void
  end?: boolean
}) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex min-h-11 items-center rounded-md px-3 text-base font-semibold transition-colors',
          isActive
            ? 'bg-accent-subtle text-brand'
            : 'text-ink hover:bg-paper',
        )
      }
    >
      {children}
    </NavLink>
  )
}
