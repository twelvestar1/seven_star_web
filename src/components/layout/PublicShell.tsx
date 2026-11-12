import { useCallback, useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import { cn } from '../../lib/cn'
import { USE_DUMMY_DATA } from '../../lib/config'
import { CookieBanner } from './CookieBanner'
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
  /** Transparent sticky header over a full-bleed hero. */
  hero?: boolean
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const drawerId = useId()
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  return (
    <div className="flex min-h-dvh flex-col">
      <header
        className={cn(
          'z-40 border-b border-line/80 backdrop-blur-md',
          hero
            ? 'absolute inset-x-0 top-0 border-transparent bg-surface/70'
            : 'sticky top-0 bg-surface/95',
        )}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="font-display text-lg font-semibold tracking-tight text-brand sm:text-xl"
            onClick={closeMenu}
          >
            7 STAR
          </Link>

          <nav
            aria-label="Account"
            className="ml-auto hidden items-center gap-2 md:flex"
          >
            {USE_DUMMY_DATA ? (
              <Link
                to="/login"
                className="mr-1 text-sm font-semibold text-ink-muted hover:text-ink"
              >
                Preview demo
              </Link>
            ) : null}
            <Button variant="secondary" to="/login">
              Log in
            </Button>
            <Button to="/register">Create account</Button>
          </nav>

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
        title="7 STAR"
      >
        <nav aria-label="Site" className="flex flex-col gap-1">
          <DrawerNavLink to="/" end onNavigate={closeMenu}>
            Home
          </DrawerNavLink>
          <DrawerNavLink to="/survey" onNavigate={closeMenu}>
            Career survey
          </DrawerNavLink>
          <DrawerNavLink to="/login" onNavigate={closeMenu}>
            Log in
          </DrawerNavLink>
          <DrawerNavLink to="/register" onNavigate={closeMenu}>
            Create account
          </DrawerNavLink>
          {USE_DUMMY_DATA ? (
            <DrawerNavLink to="/login" onNavigate={closeMenu}>
              Preview · demo roles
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
            Create a student account
          </Button>
        </div>
      </MobileDrawer>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-ink-muted sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p>
            © {new Date().getFullYear()} 7 STAR — career discovery for ages
            16–18.
          </p>
          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            <Link to="/privacy" className="font-semibold text-brand hover:underline">
              Privacy
            </Link>
            <Link to="/terms" className="font-semibold text-brand hover:underline">
              Terms
            </Link>
            <Link to="/survey" className="font-semibold text-brand hover:underline">
              Career survey
            </Link>
          </nav>
        </div>
      </footer>

      <CookieBanner />
    </div>
  )
}
