import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CookieBanner } from './CookieBanner'

export function PublicShell({
  children,
  hero,
}: {
  children: ReactNode
  /** When true, skip top chrome so the first viewport stays VIS-01 clean. */
  hero?: boolean
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      {!hero ? (
        <header className="border-b border-line bg-surface/80 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
            <Link
              to="/"
              className="font-display text-xl font-semibold tracking-tight text-brand"
            >
              7 STAR
            </Link>
            <nav className="flex items-center gap-4 text-sm font-semibold">
              <Link to="/login" className="text-ink-muted hover:text-ink">
                Log in
              </Link>
              <Link
                to="/register"
                className="text-teal underline-offset-2 hover:underline"
              >
                Create account
              </Link>
            </nav>
          </div>
        </header>
      ) : null}

      <div className="flex-1">{children}</div>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-ink-muted sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} 7 STAR — career discovery for ages 16–18.</p>
          <nav className="flex flex-wrap gap-4">
            <Link to="/privacy" className="text-teal hover:underline">
              Privacy
            </Link>
            <Link to="/terms" className="text-teal hover:underline">
              Terms
            </Link>
            <Link to="/survey" className="text-teal hover:underline">
              Career survey
            </Link>
          </nav>
        </div>
      </footer>

      <CookieBanner />
    </div>
  )
}
