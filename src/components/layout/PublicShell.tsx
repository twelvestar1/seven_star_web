import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CaretDownIcon, MoonIcon, SunIcon } from '@phosphor-icons/react'
import { APP_CONFIG } from '../../config/app'
import { useAuth } from '../../lib/auth'
import { cn } from '../../lib/cn'
import { useTheme } from '../../hooks/useTheme'
import { USE_DUMMY_DATA } from '../../lib/config'
import { roleHome, roleProfilePath } from '../../lib/roles'
import { hasStoredAuthTokens } from '../../lib/sessionToken'
import { BrandLogo } from '../brand/BrandLogo'
import { Button } from '../ui/Button'
import { PremiumBadge } from '../ui/PremiumBadge'
import { CookieBanner } from './CookieBanner'
import { NotificationBell } from './NotificationBell'
import { SiteFooter } from './SiteFooter'
import {
  DrawerNavLink,
  HamburgerButton,
  MobileDrawer,
} from './MobileDrawer'

function MobileThemeRow() {
  const { resolvedTheme, toggle } = useTheme()
  const isDark = resolvedTheme === 'dark'
  return (
    <button
      type="button"
      onClick={toggle}
      className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink-muted hover:bg-paper hover:text-ink"
    >
      {isDark ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
      {isDark ? 'Light mode' : 'Dark mode'}
    </button>
  )
}

function ThemeTogglePublic() {
  const { resolvedTheme, toggle } = useTheme()
  const isDark = resolvedTheme === 'dark'
  return (
    <button
      type="button"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggle}
      className="hidden h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 md:inline-flex"
    >
      {isDark ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
    </button>
  )
}

export function PublicShell({
  children,
  hero,
}: {
  children: ReactNode
  /** Absolute header over hero; solid sticky elsewhere. */
  hero?: boolean
}) {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)
  const drawerId = useId()
  const accountMenuId = useId()
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => {
    if (!accountOpen) return
    function onPointerDown(e: MouseEvent) {
      if (
        accountRef.current &&
        !accountRef.current.contains(e.target as Node)
      ) {
        setAccountOpen(false)
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setAccountOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [accountOpen])

  const hydratingSession = loading && hasStoredAuthTokens()
  const isStaff = user?.role === 'admin' || user?.role === 'moderator'
  const dashboardPath = user ? roleHome(user.role) : '/dashboard'
  const profilePath = user ? roleProfilePath(user.role) : '/dashboard'
  const initial = user?.username.slice(0, 1).toUpperCase() ?? '?'

  async function handleLogout() {
    setAccountOpen(false)
    setMenuOpen(false)
    await logout()
    navigate('/')
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header
        className={cn(
          'sticky top-0 z-40 isolate border-b',
          hero ? 'border-line/60' : 'border-line/80',
        )}
      >
        {/* Blur on a non-interactive layer — Firefox can break clicks when blur is on the sticky header itself */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 z-0 backdrop-blur-xl backdrop-saturate-150',
            '[@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none',
            hero
              ? 'bg-paper/75 [@media(prefers-reduced-transparency:reduce)]:bg-paper'
              : 'bg-surface/75 [@media(prefers-reduced-transparency:reduce)]:bg-surface',
          )}
        />
        <div className="relative z-10 mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
          <BrandLogo onClick={closeMenu} className="min-w-0 shrink" />

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <nav
              aria-label="Primary"
              className="hidden items-center gap-1 lg:flex"
            >
              <Link
                to="/#survey"
                className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-semibold text-ink-muted hover:bg-paper hover:text-ink"
              >
                Strengths survey
              </Link>
              <Link
                to="/career"
                className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-semibold text-ink-muted hover:bg-paper hover:text-ink"
              >
                Career profiles
              </Link>
              <Link
                to="/resources"
                className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-semibold text-ink-muted hover:bg-paper hover:text-ink"
              >
                Resources
              </Link>
              <Link
                to="/about"
                className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-semibold text-ink-muted hover:bg-paper hover:text-ink"
              >
                About
              </Link>
              {USE_DUMMY_DATA && !user ? (
                <Link
                  to="/login"
                  className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-semibold text-ink-muted hover:bg-paper hover:text-ink"
                >
                  Preview
                </Link>
              ) : null}
            </nav>

            <ThemeTogglePublic />
            <div className="hidden items-center gap-2 border-l border-line pl-3 md:flex">
              {user ? (
                <>
                  {isStaff ? (
                    <a
                      href={APP_CONFIG.adminAppUrl}
                      className="inline-flex min-h-10 items-center rounded-md bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover"
                    >
                      Admin console
                    </a>
                  ) : (
                    <>
                      <Button
                        to={dashboardPath}
                        className="min-h-10 px-4 text-sm"
                      >
                        Dashboard
                      </Button>
                      <NotificationBell />
                    </>
                  )}

                  <div className="relative" ref={accountRef}>
                    <button
                      type="button"
                      className="inline-flex min-h-10 items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-paper"
                      aria-expanded={accountOpen}
                      aria-haspopup="menu"
                      aria-controls={accountMenuId}
                      onClick={() => setAccountOpen((v) => !v)}
                    >
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white"
                        aria-hidden="true"
                      >
                        {initial}
                      </span>
                      <span className="flex max-w-[8rem] items-center gap-1 text-sm font-medium text-ink">
                        <span className="truncate">{user.username}</span>
                        {user.isPremium ? <PremiumBadge size="xs" /> : null}
                      </span>
                      <CaretDownIcon
                        className={cn(
                          'h-3.5 w-3.5 text-ink-muted transition-transform',
                          accountOpen && 'rotate-180',
                        )}
                        weight="bold"
                      />
                    </button>

                    {accountOpen ? (
                      <div
                        id={accountMenuId}
                        role="menu"
                        className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg border border-line bg-surface py-1 shadow-[0_12px_32px_rgba(33,20,58,0.12)]"
                      >
                        {!isStaff ? (
                          <Link
                            role="menuitem"
                            to={profilePath}
                            className="block px-3 py-2.5 text-sm font-medium text-ink hover:bg-accent-subtle hover:text-brand"
                            onClick={() => setAccountOpen(false)}
                          >
                            View profile
                          </Link>
                        ) : null}
                        <button
                          role="menuitem"
                          type="button"
                          className="block w-full px-3 py-2.5 text-left text-sm font-semibold text-danger hover:bg-danger-subtle"
                          onClick={() => void handleLogout()}
                        >
                          Log out
                        </button>
                      </div>
                    ) : null}
                  </div>
                </>
              ) : hydratingSession ? (
                <div
                  className="h-9 w-36 animate-pulse rounded-md bg-paper"
                  aria-hidden="true"
                />
              ) : (
                <>
                  <Button
                    variant="secondary"
                    to="/login"
                    className="min-h-10 px-4 text-sm"
                  >
                    Log in
                  </Button>
                  <Button to="/register" className="min-h-10 px-4 text-sm">
                    Create account
                  </Button>
                </>
              )}
            </div>

            <div className="lg:hidden">
              <HamburgerButton
                open={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
                controlsId={drawerId}
              />
            </div>
          </div>
        </div>
      </header>

      <MobileDrawer
        id={drawerId}
        open={menuOpen}
        onClose={closeMenu}
        title={APP_CONFIG.shortName}
      >
        <p className="mb-4 px-3 text-sm font-semibold text-ink-muted">
          {APP_CONFIG.tagline}
        </p>
        <nav aria-label="Site" className="flex flex-col gap-1">
          <DrawerNavLink to="/" end onNavigate={closeMenu}>
            Home
          </DrawerNavLink>
          <DrawerNavLink to="/#survey" onNavigate={closeMenu}>
            Strengths survey
          </DrawerNavLink>
          <DrawerNavLink to="/career" onNavigate={closeMenu}>
            Career profiles
          </DrawerNavLink>
          <DrawerNavLink to="/resources" onNavigate={closeMenu}>
            Resources
          </DrawerNavLink>
          <DrawerNavLink to="/about" onNavigate={closeMenu}>
            About
          </DrawerNavLink>
          {user ? (
            <>
              <div className="my-2 border-t border-line" />
              {!isStaff ? (
                <>
                  <DrawerNavLink to={dashboardPath} onNavigate={closeMenu}>
                    Dashboard
                  </DrawerNavLink>
                  <DrawerNavLink to={profilePath} onNavigate={closeMenu}>
                    View profile
                  </DrawerNavLink>
                </>
              ) : (
                <a
                  href={APP_CONFIG.adminAppUrl}
                  className="rounded-md px-3 py-2.5 text-sm font-semibold text-brand hover:bg-accent-subtle"
                >
                  Admin console
                </a>
              )}
              <button
                type="button"
                className="rounded-md px-3 py-2.5 text-left text-sm font-semibold text-danger hover:bg-danger-subtle"
                onClick={() => void handleLogout()}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <DrawerNavLink to="/login" onNavigate={closeMenu}>
                Log in
              </DrawerNavLink>
              <DrawerNavLink to="/register" onNavigate={closeMenu}>
                Create account
              </DrawerNavLink>
              {USE_DUMMY_DATA ? (
                <DrawerNavLink to="/login" onNavigate={closeMenu}>
                  Preview demo roles
                </DrawerNavLink>
              ) : null}
            </>
          )}
          <div className="my-3 border-t border-line" />
          <DrawerNavLink to="/privacy" onNavigate={closeMenu}>
            Privacy
          </DrawerNavLink>
          <DrawerNavLink to="/terms" onNavigate={closeMenu}>
            Terms
          </DrawerNavLink>
          <MobileThemeRow />
        </nav>

        {!user ? (
          <div className="mt-6 flex flex-col gap-2">
            <Button to="/#survey" className="w-full" onClick={closeMenu}>
              Take the survey
            </Button>
            <Button
              variant="secondary"
              to="/register?role=student"
              className="w-full"
              onClick={closeMenu}
            >
              Student sign up
            </Button>
          </div>
        ) : null}
      </MobileDrawer>

      <div className="flex-1">{children}</div>

      <SiteFooter variant={user ? 'app' : 'public'} />

      <CookieBanner />
    </div>
  )
}
