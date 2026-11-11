import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { roleLabel } from '../../lib/roles'
import { Button } from '../ui/Button'
import { CookieBanner } from './CookieBanner'

const navByRole: Record<
  string,
  { to: string; label: string }[]
> = {
  student: [
    { to: '/student', label: 'Home' },
    { to: '/student/projects', label: 'Projects' },
  ],
  parent: [
    { to: '/parent', label: 'Home' },
    { to: '/parent/approvals', label: 'Approvals' },
  ],
  company: [
    { to: '/company', label: 'Home' },
    { to: '/company/projects', label: 'Projects' },
  ],
  admin: [
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/companies', label: 'Companies' },
    { to: '/admin/survey', label: 'Survey' },
  ],
  moderator: [
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/companies', label: 'Companies' },
    { to: '/admin/survey', label: 'Survey' },
  ],
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return <>{children}</>
  }

  const nav = navByRole[user.role] ?? []

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <div className="relative flex min-h-dvh flex-col bg-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(ellipse_at_top,_rgba(98,38,176,0.08),_transparent_70%)]"
      />
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to={nav[0]?.to ?? '/'}
            className="font-display text-lg font-semibold tracking-tight text-brand"
          >
            7 STAR
          </Link>
          <span className="rounded-md border border-line bg-accent-subtle px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-brand">
            {roleLabel(user.role)}
          </span>
          <nav className="ml-auto hidden items-center gap-4 text-sm font-semibold md:flex">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-ink-muted hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <p className="ml-auto truncate text-sm text-ink-muted md:ml-0">
            {user.username}
          </p>
          <Button variant="secondary" type="button" onClick={() => void handleLogout()}>
            Log out
          </Button>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 border-t border-line px-2 py-2 md:hidden">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex-1 rounded-md px-2 py-2 text-center text-xs font-semibold text-ink-muted hover:bg-paper hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 md:py-8 lg:px-8">
        {children}
      </main>

      <CookieBanner />
    </div>
  )
}
