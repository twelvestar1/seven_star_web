import { useCallback, useId, useState, type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { roleLabel } from '../../lib/roles'
import { BrandLogo } from '../brand/BrandLogo'
import { Button } from '../ui/Button'
import { useConfirmDialog } from '../ui/ConfirmDialog'
import { cn } from '../../lib/cn'
import { APP_CONFIG } from '../../config/app'
import { CookieBanner } from './CookieBanner'
import {
  DrawerNavLink,
  HamburgerButton,
  MobileDrawer,
} from './MobileDrawer'

const navByRole: Record<string, { to: string; label: string; end?: boolean }[]> =
  {
    student: [
      { to: '/dashboard', label: 'Home', end: true },
      { to: '/student/projects', label: 'Projects' },
      { to: '/student/career', label: 'Career' },
      { to: '/student/profile', label: 'Profile' },
      { to: '/student/invite-parent', label: 'Invite parent' },
      { to: '/billing', label: 'Billing' },
    ],
    parent: [
      { to: '/dashboard', label: 'Home', end: true },
      { to: '/parent/approvals', label: 'Approvals' },
      { to: '/parent/profile', label: 'Profile' },
      { to: '/billing', label: 'Billing' },
    ],
    company: [
      { to: '/dashboard', label: 'Home', end: true },
      { to: '/company/projects', label: 'Projects' },
      { to: '/company/profile', label: 'Profile' },
      { to: '/billing', label: 'Billing' },
    ],
    admin: [],
    moderator: [],
  }

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const drawerId = useId()
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const { ask, dialog: confirmDialog } = useConfirmDialog()

  if (!user) {
    return <>{children}</>
  }

  const nav = navByRole[user.role] ?? []
  const home = nav[0]?.to ?? '/'
  const initial = user.username.slice(0, 1).toUpperCase()

  function requestLogout() {
    ask({
      title: 'Log out?',
      description: 'You will need to sign in again to access your account.',
      confirmLabel: 'Log out',
      tone: 'danger',
      onConfirm: async () => {
        closeMenu()
        await logout()
        navigate('/login')
      },
    })
  }

  return (
    <div className="relative flex min-h-dvh flex-col bg-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(ellipse_at_top,_rgba(98,38,176,0.08),_transparent_70%)]"
      />

      <header className="sticky top-0 z-40 isolate border-b border-line bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-surface/90 backdrop-blur-md"
        />
        <div className="relative z-10 mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
          <BrandLogo
            link={false}
            className="shrink-0"
            imgClassName="h-8 w-8 sm:h-9 sm:w-9"
          />
          <Link to={home} className="sr-only">
            {APP_CONFIG.name} home
          </Link>

          <span className="hidden rounded-md border border-line bg-accent-subtle px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-brand sm:inline-flex">
            {roleLabel(user.role)}
          </span>

          <nav
            aria-label="Primary"
            className="ml-auto hidden items-center gap-1 md:flex"
          >
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-10 items-center rounded-md px-3 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-accent-subtle text-brand'
                      : 'text-ink-muted hover:bg-paper hover:text-ink',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto hidden items-center gap-3 md:ml-4 md:flex">
            <div className="flex items-center gap-2 border-l border-line pl-4">
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white"
                aria-hidden="true"
              >
                {initial}
              </span>
              <p className="max-w-[8rem] truncate text-sm font-medium text-ink">
                {user.username}
              </p>
            </div>
            <Button
              variant="secondary"
              type="button"
              onClick={requestLogout}
            >
              Log out
            </Button>
          </div>

          <div className="ml-auto md:hidden">
            <HamburgerButton
              open={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              controlsId={drawerId}
            />
          </div>
        </div>
      </header>

      <MobileDrawer
        id={drawerId}
        open={menuOpen}
        onClose={closeMenu}
        title={APP_CONFIG.shortName}
      >
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-line bg-paper px-3 py-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{user.username}</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              {roleLabel(user.role)}
            </p>
          </div>
        </div>

        <nav aria-label="Primary" className="flex flex-col gap-1">
          {nav.map((item) => (
            <DrawerNavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onNavigate={closeMenu}
            >
              {item.label}
            </DrawerNavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-line pt-4">
          <Button
            variant="secondary"
            type="button"
            className="w-full"
            onClick={requestLogout}
          >
            Log out
          </Button>
        </div>
      </MobileDrawer>

      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 md:py-8 lg:px-8">
        {children}
      </main>

      <CookieBanner />
      {confirmDialog}
    </div>
  )
}
