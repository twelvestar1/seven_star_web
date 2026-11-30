import { cn } from '../../lib/cn'

type SkeletonProps = {
  className?: string
  variant?: 'text' | 'title' | 'circle' | 'card'
  width?: string
  lines?: number
}

const variantClasses: Record<string, string> = {
  text: 'h-4 rounded-md',
  title: 'h-7 rounded-md',
  circle: 'rounded-full',
  card: 'h-24 rounded-xl',
}

export function Skeleton({
  className,
  variant = 'text',
  width,
  lines,
}: SkeletonProps) {
  const base = cn('animate-pulse bg-line/50', variantClasses[variant], width, className)

  if (lines && lines > 1) {
    return (
      <div role="status" aria-label="Loading" className="space-y-3">
        {Array.from({ length: lines }, (_, i) => (
          <div
            key={i}
            className={cn(base, i === lines - 1 && 'w-3/4')}
          />
        ))}
      </div>
    )
  }

  return <div role="status" aria-label="Loading" className={base} />
}
