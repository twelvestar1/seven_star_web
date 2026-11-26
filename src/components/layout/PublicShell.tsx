import { useCallback, useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { APP_CONFIG } from '../../config/app'
import { Button } from '../ui/Button'
import { BrandLogo } from '../brand/BrandLogo'
import { cn } from '../../lib/cn'
import { USE_DUMMY_DATA } from '../../lib/config'
import { CookieBanner } from './CookieBanner'
import { SiteFooter } from './SiteFooter'
import {
  DrawerNavLink,
  HamburgerButton,
  MobileDrawer,
} from './MobileDrawer'

export function PublicShell({
  children,
  hero,
}: {
  children: ReactNode
  /** Absolute header over hero; solid sticky elsewhere. */
  hero?: boolean
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const drawerId = useId()
  const closeMenu = useCallback(() => setMenuOpen(false), [])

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
              {USE_DUMMY_DATA ? (
                <Link
                  to="/login"
                  className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-semibold text-ink-muted hover:bg-paper hover:text-ink"
                >
                  Preview
                </Link>
              ) : null}
            </nav>

            <div className="hidden items-center gap-2 border-l border-line pl-3 md:flex">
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
            </div>

            <div className="md:hidden">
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
          <div className="my-3 border-t border-line" />
          <DrawerNavLink to="/privacy" onNavigate={closeMenu}>
            Privacy
          </DrawerNavLink>
          <DrawerNavLink to="/terms" onNavigate={closeMenu}>
            Terms
          </DrawerNavLink>
        </nav>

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
      </MobileDrawer>

      <div className="flex-1">{children}</div>

      <SiteFooter variant="public" />

      <CookieBanner />
    </div>
  )
}
