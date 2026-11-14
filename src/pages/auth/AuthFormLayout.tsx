import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '@phosphor-icons/react/ArrowLeft'
import { BrandLogo } from '../../components/brand/BrandLogo'
import { PublicShell } from '../../components/layout/PublicShell'
import { APP_CONFIG } from '../../config/app'

export function AuthFormLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <PublicShell>
      <div className="bg-paper">
        <div className="mx-auto max-w-lg px-4 py-5 sm:px-6 sm:py-10 lg:py-12">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted transition-colors hover:text-brand"
          >
            <ArrowLeftIcon size={16} weight="bold" aria-hidden="true" />
            Back to {APP_CONFIG.shortName}
          </Link>

          <div className="mt-4 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_0_rgba(33,20,58,0.04)] sm:mt-8 sm:p-8">
            <BrandLogo link={false} imgClassName="h-8 w-8" />
            <h1 className="mt-3 font-display text-[1.75rem] font-semibold tracking-[-0.03em] text-ink sm:mt-4 sm:text-3xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-2 text-base leading-relaxed text-ink-muted">
                {description}
              </p>
            ) : null}
            <div className="mt-6 sm:mt-7">{children}</div>
            {footer ? (
              <div className="mt-6 border-t border-line pt-5 text-sm text-ink-muted">
                {footer}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </PublicShell>
  )
}
