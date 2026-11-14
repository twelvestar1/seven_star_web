import { Link } from 'react-router-dom'
import { APP_CONFIG } from '../../config/app'
import { cn } from '../../lib/cn'

type BrandLogoProps = {
  /** Show wordmark next to the mark */
  withWordmark?: boolean
  /** Link to home (default true) */
  link?: boolean
  className?: string
  imgClassName?: string
  onClick?: () => void
}

export function BrandLogo({
  withWordmark = true,
  link = true,
  className,
  imgClassName,
  onClick,
}: BrandLogoProps) {
  const content = (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <img
        src={APP_CONFIG.logoMark}
        alt=""
        width={36}
        height={36}
        className={cn('h-9 w-9 rounded-lg object-cover', imgClassName)}
        decoding="async"
      />
      {withWordmark ? (
        <span className="font-display text-lg font-semibold tracking-tight text-brand sm:text-xl">
          {APP_CONFIG.shortName}
        </span>
      ) : (
        <span className="sr-only">{APP_CONFIG.name}</span>
      )}
    </span>
  )

  if (!link) return content

  return (
    <Link
      to="/"
      className="inline-flex items-center"
      onClick={onClick}
      aria-label={APP_CONFIG.name}
    >
      {content}
    </Link>
  )
}
