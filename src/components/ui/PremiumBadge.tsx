import { cn } from '../../lib/cn'

export function PremiumBadge({
  size = 'sm',
  className,
}: {
  size?: 'xs' | 'sm' | 'md'
  className?: string
}) {
  const sizeClass = {
    xs: 'h-3.5 w-3.5',
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
  }[size]

  return (
    <span
      title="Premium member"
      className={cn('inline-flex shrink-0 text-amber-500', className)}
    >
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className={sizeClass}
        aria-label="Premium"
        role="img"
      >
        <path d="M10 1l2.39 4.84L17.5 6.9l-3.75 3.66.89 5.17L10 13.4l-4.64 2.44.89-5.17L2.5 6.91l5.11-.74L10 1z" />
      </svg>
    </span>
  )
}
