import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { InstagramLogoIcon } from '@phosphor-icons/react/InstagramLogo'
import { LinkedinLogoIcon } from '@phosphor-icons/react/LinkedinLogo'
import { XLogoIcon } from '@phosphor-icons/react/XLogo'
import { APP_CONFIG } from '../../config/app'
import { api } from '../../lib/api'
import { SOCIAL_LINKS, type SocialId } from '../../lib/social'
import { BrandLogo } from '../brand/BrandLogo'

const SOCIAL_ICONS: Record<SocialId, typeof LinkedinLogoIcon> = {
  linkedin: LinkedinLogoIcon,
  instagram: InstagramLogoIcon,
  x: XLogoIcon,
}

type SocialItem = {
  id: SocialId
  label: string
  href: string
}

const FALLBACK: SocialItem[] = SOCIAL_LINKS.map((item) => ({ ...item }))

export function SiteFooter({
  variant = 'public',
}: {
  /** Logged-in app footer drops “Create account”. */
  variant?: 'public' | 'app'
}) {
  const [links, setLinks] = useState<SocialItem[]>(FALLBACK)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const res = await api<{ links: SocialItem[] }>(
          '/public/social-links',
          { cacheTtl: 5 * 60_000 },
        )
        if (!cancelled && res.links?.length) {
          setLinks(
            res.links.filter((l): l is SocialItem =>
              Boolean(l?.id && l?.href && SOCIAL_ICONS[l.id as SocialId]),
            ) as SocialItem[],
          )
        }
      } catch {
        /* keep defaults */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1.2fr_1fr_auto] lg:px-8">
        <div>
          <BrandLogo link={false} />
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">
            {APP_CONFIG.tagline} — career discovery through educational projects
            for students aged 14–21.
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-col gap-2 text-sm sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2 md:flex-col md:gap-2"
        >
          <Link to="/about" className="font-semibold text-ink hover:text-brand">
            About
          </Link>
          <Link
            to="/#survey"
            className="font-semibold text-ink hover:text-brand"
          >
            Strengths survey
          </Link>
          <Link
            to="/resources"
            className="font-semibold text-ink hover:text-brand"
          >
            Career resources
          </Link>
          <Link
            to="/privacy"
            className="font-semibold text-ink hover:text-brand"
          >
            Privacy
          </Link>
          <Link to="/terms" className="font-semibold text-ink hover:text-brand">
            Terms
          </Link>
          {variant === 'public' ? (
            <Link
              to="/register"
              className="font-semibold text-ink hover:text-brand"
            >
              Create account
            </Link>
          ) : (
            <Link
              to="/billing"
              className="font-semibold text-ink hover:text-brand"
            >
              Billing
            </Link>
          )}
        </nav>

        <div>
          <p className="text-sm font-semibold text-ink">Follow</p>
          <ul className="mt-3 flex items-center gap-2">
            {links.map((item) => {
              const Icon = SOCIAL_ICONS[item.id]
              if (!Icon) return null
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
  )
}
