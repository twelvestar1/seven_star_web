import { useCallback, useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { InstagramLogoIcon } from '@phosphor-icons/react/InstagramLogo'
import { LinkedinLogoIcon } from '@phosphor-icons/react/LinkedinLogo'
import { XLogoIcon } from '@phosphor-icons/react/XLogo'
import { APP_CONFIG } from '../../config/app'
import { Button } from '../ui/Button'
import { BrandLogo } from '../brand/BrandLogo'
import { cn } from '../../lib/cn'
import { USE_DUMMY_DATA } from '../../lib/config'
import { SOCIAL_LINKS, type SocialId } from '../../lib/social'
import { CookieBanner } from './CookieBanner'
import {
  DrawerNavLink,
  HamburgerButton,
  MobileDrawer,
} from './MobileDrawer'

const SOCIAL_ICONS: Record<
  SocialId,
  typeof LinkedinLogoIcon
> = {
  linkedin: LinkedinLogoIcon,
  instagram: InstagramLogoIcon,
  x: XLogoIcon,
}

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
          hero ? 'border-line/70 bg-paper' : 'border-line bg-surface',
        )}
      >
        {/* Blur on a non-interactive layer — Firefox can break clicks when blur is on the sticky header itself */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 z-0 backdrop-blur-md',
            hero ? 'bg-paper/90' : 'bg-surface/90',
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
                to="/survey"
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
          <DrawerNavLink to="/survey" onNavigate={closeMenu}>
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
          <Button to="/survey" className="w-full" onClick={closeMenu}>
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

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1.2fr_1fr_auto] lg:px-8">
          <div>
            <BrandLogo link={false} />
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">
              {APP_CONFIG.tagline} — career discovery through educational
              projects for students aged 16–18.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-2 text-sm sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2 md:flex-col md:gap-2">
            <Link to="/about" className="font-semibold text-ink hover:text-brand">
              About
            </Link>
            <Link to="/survey" className="font-semibold text-ink hover:text-brand">
              Strengths survey
            </Link>
            <Link to="/resources" className="font-semibold text-ink hover:text-brand">
              Career resources
            </Link>
            <Link to="/privacy" className="font-semibold text-ink hover:text-brand">
              Privacy
            </Link>
            <Link to="/terms" className="font-semibold text-ink hover:text-brand">
              Terms
            </Link>
            <Link to="/register" className="font-semibold text-ink hover:text-brand">
              Create account
            </Link>
          </nav>

          <div>
            <p className="text-sm font-semibold text-ink">Follow</p>
            <ul className="mt-3 flex items-center gap-2">
              {SOCIAL_LINKS.map((item) => {
                const Icon = SOCIAL_ICONS[item.id]
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-line bg-paper text-ink transition-colors hover:border-brand/40 hover:bg-accent-subtle hover:text-brand"
                    >
                      <Icon size={20} weight="regular" aria-hidden="true" />
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
        <div className="border-t border-line">
          <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-ink-subtle sm:px-6 lg:px-8">
            © {new Date().getFullYear()} {APP_CONFIG.name}. Parent approval
            required for under-18 project participation.
          </p>
        </div>
      </footer>

      <CookieBanner />
    </div>
  )
}
