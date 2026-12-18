/**
 * Signed-in app layout: fixed left sidebar on desktop (lg+), slim top bar,
 * and the same navigation in a slide-out drawer on smaller screens.
 */
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  BooksIcon,
  BriefcaseIcon,
  CaretDownIcon,
  CaretUpDownIcon,
  ChalkboardTeacherIcon,
  CheckSquareOffsetIcon,
  CreditCardIcon,
  HouseIcon,
  IdentificationCardIcon,
  MoonIcon,
  SignOutIcon,
  SunIcon,
  UserCircleIcon,
  UserPlusIcon,
  UsersThreeIcon,
  type Icon,
} from '@phosphor-icons/react'
import { useAuth } from '../../lib/auth'
import { useTheme } from '../../hooks/useTheme'
import { roleLabel, roleProfilePath } from '../../lib/roles'
import { BrandLogo } from '../brand/BrandLogo'
import { useConfirmDialog } from '../ui/ConfirmDialog'
import { cn } from '../../lib/cn'
import { APP_CONFIG } from '../../config/app'
import { PremiumBadge } from '../ui/PremiumBadge'
import { CookieBanner } from './CookieBanner'
import { NotificationBell } from './NotificationBell'
import { SiteFooter } from './SiteFooter'
import { HamburgerButton, MobileDrawer } from './MobileDrawer'

type NavChildItem = { to: string; label: string; end?: boolean }
type NavItem = {
  to: string
  label: string
  icon: Icon
  end?: boolean
  children?: NavChildItem[]
}

const navByRole: Record<string, NavItem[]> = {
  student: [
    { to: '/dashboard', label: 'Home', icon: HouseIcon, end: true },
    { to: '/student/projects', label: 'Projects', icon: BriefcaseIcon },
    { to: '/resources', label: 'Resources', icon: BooksIcon },
    { to: '/student/coaching', label: 'Coaching', icon: ChalkboardTeacherIcon },
    {
      to: '/student/career',
      label: 'Career',
      icon: IdentificationCardIcon,
      children: [
        { to: '/student/career', label: 'Career profile', end: true },
        { to: '/student/career/guide', label: 'Career Guide', end: true },
      ],
    },
    { to: '/student/invite-parent', label: 'Invite parent', icon: UserPlusIcon },
    { to: '/billing', label: 'Billing', icon: CreditCardIcon },
  ],
  parent: [
    { to: '/dashboard', label: 'Home', icon: HouseIcon, end: true },
    { to: '/parent/approvals', label: 'Approvals', icon: CheckSquareOffsetIcon },
    { to: '/billing', label: 'Billing', icon: CreditCardIcon },
  ],
  company: [
    { to: '/dashboard', label: 'Home', icon: HouseIcon, end: true },
    { to: '/company/projects', label: 'Projects', icon: BriefcaseIcon },
    { to: '/company/talent', label: 'Talent', icon: UsersThreeIcon },
    { to: '/billing', label: 'Billing', icon: CreditCardIcon },
  ],
  admin: [],
  moderator: [],
}

function SideNav({
  items,
  onNavigate,
}: {
  items: NavItem[]
  onNavigate?: () => void
}) {
  const { pathname } = useLocation()
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})

  return (
    <nav aria-label="Primary">
      <ul className="flex flex-col gap-0.5">
        {items.map(({ to, label, icon: ItemIcon, end, children }) => {
          if (children && children.length > 0) {
            const groupActive = children.some((child) =>
              child.end
                ? pathname === child.to
                : pathname.startsWith(child.to),
            )
            const isOpen = openGroups[to] ?? groupActive
            return (
              <li key={to}>
                <div className="flex items-center">
                  <NavLink
                    to={to}
                    end
                    onClick={() => {
                      setOpenGroups((prev) => ({ ...prev, [to]: true }))
                      onNavigate?.()
                    }}
                    className={cn(
                      'group relative flex min-h-10 flex-1 items-center gap-3 rounded-lg px-3 text-sm font-medium',
                      'transition-colors duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
                      groupActive
                        ? 'bg-accent-subtle text-brand'
                        : 'text-ink-muted hover:bg-paper hover:text-ink',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute inset-y-2 left-0 w-0.5 rounded-full bg-brand transition-opacity',
                        groupActive ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <ItemIcon
                      aria-hidden="true"
                      weight={groupActive ? 'fill' : 'regular'}
                      className={cn(
                        'h-5 w-5 shrink-0',
                        groupActive
                          ? 'text-brand'
                          : 'text-ink-subtle group-hover:text-ink-muted',
                      )}
                    />
                    <span className="flex-1 truncate">{label}</span>
                  </NavLink>
                  <button
                    type="button"
                    aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${label} menu`}
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenGroups((prev) => ({ ...prev, [to]: !isOpen }))
                    }
                    className="ml-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-subtle hover:bg-paper hover:text-ink"
                  >
                    <CaretDownIcon
                      className={cn(
                        'h-4 w-4 transition-transform duration-150',
                        isOpen && 'rotate-180',
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </div>
                {isOpen ? (
                  <ul className="mt-0.5 ml-5 flex flex-col gap-0.5 border-l border-line pl-3">
                    {children.map((child) => (
                      <li key={child.to}>
                        <NavLink
                          to={child.to}
                          end={child.end}
                          onClick={onNavigate}
                          className={({ isActive }) =>
                            cn(
                              'flex min-h-9 items-center rounded-md px-2.5 text-sm font-medium transition-colors',
                              isActive
                                ? 'bg-accent-subtle/80 text-brand'
                                : 'text-ink-muted hover:bg-paper hover:text-ink',
                            )
                          }
                        >
                          <span className="truncate">{child.label}</span>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            )
          }

          return (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium',
                    'transition-colors duration-150',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
                    isActive
                      ? 'bg-accent-subtle text-brand'
                      : 'text-ink-muted hover:bg-paper hover:text-ink',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute inset-y-2 left-0 w-0.5 rounded-full bg-brand transition-opacity',
                        isActive ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <ItemIcon
                      aria-hidden="true"
                      weight={isActive ? 'fill' : 'regular'}
                      className={cn(
                        'h-5 w-5 shrink-0',
                        isActive ? 'text-brand' : 'text-ink-subtle group-hover:text-ink-muted',
                      )}
                    />
                    <span className="truncate">{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function Avatar({ initial }: { initial: string }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white"
    >
      {initial}
      <span className="absolute bottom-0 right-0 flex h-2.5 w-2.5 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/70 motion-reduce:animate-none" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-success ring-2 ring-surface" />
      </span>
    </span>
  )
}

function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, toggle } = useTheme()
  const isDark = resolvedTheme === 'dark'
  return (
    <button
      type="button"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggle}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
        'text-ink-muted hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
        className,
      )}
    >
      {isDark ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
    </button>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [headerAccountOpen, setHeaderAccountOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)
  const headerAccountRef = useRef<HTMLDivElement>(null)
  const drawerId = useId()
  const accountMenuId = useId()
  const headerAccountMenuId = useId()
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const { ask, dialog: confirmDialog } = useConfirmDialog()

  useEffect(() => {
    if (!accountOpen && !headerAccountOpen) return
    function onPointerDown(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false)
      }
      if (
        headerAccountRef.current &&
        !headerAccountRef.current.contains(e.target as Node)
      ) {
        setHeaderAccountOpen(false)
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setAccountOpen(false)
        setHeaderAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [accountOpen, headerAccountOpen])

  if (!user) {
    return <>{children}</>
  }

  const nav = navByRole[user.role] ?? []
  const home = nav[0]?.to ?? '/'
  const profilePath = roleProfilePath(user.role)
  const initial = user.username.slice(0, 1).toUpperCase()

  function requestLogout() {
    setAccountOpen(false)
    setHeaderAccountOpen(false)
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

  const identity = (
    <div className="min-w-0 flex-1 text-left">
      <p className="flex items-center gap-1 text-sm font-semibold text-ink">
        <span className="truncate">{user.username}</span>
        {user.isPremium ? <PremiumBadge size="xs" /> : null}
      </p>
      <p className="truncate text-xs text-ink-muted">{roleLabel(user.role)}</p>
    </div>
  )

  return (
    <div className="min-h-dvh bg-paper">
      {/* —— Desktop sidebar —— */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-line px-5">
          <Link
            to={home}
            className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
          >
            <BrandLogo link={false} imgClassName="h-8 w-8" />
            <span className="sr-only">{APP_CONFIG.name} home</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
            Menu
          </p>
          <SideNav items={nav} />
        </div>

        <div className="shrink-0 border-t border-line px-3 pt-2 pb-0">
          <ThemeToggle />
        </div>

        <div ref={accountRef} className="relative shrink-0 border-t border-line p-3">
          {accountOpen ? (
            <div
              id={accountMenuId}
              role="menu"
              className="absolute inset-x-3 bottom-full mb-2 overflow-hidden rounded-lg border border-line bg-surface py-1 shadow-[0_12px_32px_rgba(33,20,58,0.14)] animate-[fadeRise_160ms_cubic-bezier(0.22,1,0.36,1)]"
            >
              <Link
                role="menuitem"
                to={profilePath}
                onClick={() => setAccountOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-ink hover:bg-accent-subtle hover:text-brand"
              >
                <UserCircleIcon className="h-4.5 w-4.5" aria-hidden="true" />
                View profile
              </Link>
              <button
                role="menuitem"
                type="button"
                onClick={requestLogout}
                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-semibold text-danger hover:bg-danger-subtle"
              >
                <SignOutIcon className="h-4.5 w-4.5" aria-hidden="true" />
                Log out
              </button>
            </div>
          ) : null}
          <button
            type="button"
            aria-expanded={accountOpen}
            aria-haspopup="menu"
            aria-controls={accountMenuId}
            onClick={() => setAccountOpen((v) => !v)}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg p-2 transition-colors',
              'hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
              accountOpen && 'bg-paper',
            )}
          >
            <Avatar initial={initial} />
            {identity}
            <CaretUpDownIcon className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* —— Content column —— */}
      <div className="flex min-h-dvh flex-col overflow-x-clip lg:pl-64">
        <header className="sticky top-0 z-30 isolate border-b border-line">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-surface/85 backdrop-blur-xl [@media(prefers-reduced-transparency:reduce)]:bg-surface [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none"
          />
          <div className="flex h-14 items-center gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
            <div className="lg:hidden">
              <HamburgerButton
                open={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
                controlsId={drawerId}
              />
            </div>
            <Link to={home} className="lg:hidden">
              <BrandLogo link={false} imgClassName="h-8 w-8" />
              <span className="sr-only">{APP_CONFIG.name} home</span>
            </Link>
            <div className="ml-auto flex items-center gap-2">
              <ThemeToggle />
              <NotificationBell />

              <div ref={headerAccountRef} className="relative">
                <button
                  type="button"
                  aria-expanded={headerAccountOpen}
                  aria-haspopup="menu"
                  aria-controls={headerAccountMenuId}
                  onClick={() => setHeaderAccountOpen((v) => !v)}
                  className={cn(
                    'inline-flex min-h-10 items-center gap-2 rounded-lg px-1.5 py-1 transition-colors',
                    'hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
                    headerAccountOpen && 'bg-paper',
                  )}
                >
                  <Avatar initial={initial} />
                  <div className="hidden max-w-[9rem] text-left sm:block">
                    <p className="flex items-center gap-1 text-sm font-semibold leading-tight text-ink">
                      <span className="truncate">{user.username}</span>
                      {user.isPremium ? <PremiumBadge size="xs" /> : null}
                    </p>
                    <p className="truncate text-xs leading-tight text-ink-muted">
                      {roleLabel(user.role)}
                    </p>
                  </div>
                </button>

                {headerAccountOpen ? (
                  <div
                    id={headerAccountMenuId}
                    role="menu"
                    className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg border border-line bg-surface py-1 shadow-[0_12px_32px_rgba(33,20,58,0.14)] animate-[fadeRise_160ms_cubic-bezier(0.22,1,0.36,1)]"
                  >
                    <Link
                      role="menuitem"
                      to={profilePath}
                      onClick={() => setHeaderAccountOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-ink hover:bg-accent-subtle hover:text-brand"
                    >
                      <UserCircleIcon className="h-4.5 w-4.5" aria-hidden="true" />
                      View profile
                    </Link>
                    <button
                      role="menuitem"
                      type="button"
                      onClick={requestLogout}
                      className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-semibold text-danger hover:bg-danger-subtle"
                    >
                      <SignOutIcon className="h-4.5 w-4.5" aria-hidden="true" />
                      Log out
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 md:py-8 lg:px-8">
          {children}
        </main>

        <SiteFooter variant="app" />
      </div>

      {/* —— Mobile / tablet drawer —— */}
      <MobileDrawer
        id={drawerId}
        open={menuOpen}
        onClose={closeMenu}
        title={APP_CONFIG.shortName}
      >
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-line bg-paper p-3">
          <Avatar initial={initial} />
          {identity}
        </div>

        <SideNav items={nav} onNavigate={closeMenu} />

        <div className="mt-auto flex flex-col gap-0.5 border-t border-line pt-3">
          <div className="flex items-center gap-2 px-3 py-1">
            <ThemeToggle />
            <span className="text-sm text-ink-muted">Theme</span>
          </div>
          <Link
            to={profilePath}
            onClick={closeMenu}
            className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink-muted hover:bg-paper hover:text-ink"
          >
            <UserCircleIcon className="h-5 w-5 text-ink-subtle" aria-hidden="true" />
            View profile
          </Link>
          <button
            type="button"
            onClick={requestLogout}
            className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold text-danger hover:bg-danger-subtle"
          >
            <SignOutIcon className="h-5 w-5" aria-hidden="true" />
            Log out
          </button>
        </div>
      </MobileDrawer>

      <CookieBanner />
      {confirmDialog}
    </div>
  )
}
