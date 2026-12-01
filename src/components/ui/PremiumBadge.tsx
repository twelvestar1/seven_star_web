import { CrownSimple } from '@phosphor-icons/react'
import { cn } from '../../lib/cn'

export function PremiumBadge({
  size = 'sm',
  className,
}: {
  size?: 'xs' | 'sm' | 'md'
  className?: string
}) {
  const styles = {
    xs: 'gap-0.5 px-1.5 py-0.5 text-[10px] leading-none [&_svg]:h-2.5 [&_svg]:w-2.5',
    sm: 'gap-1 px-2 py-0.5 text-xs leading-tight [&_svg]:h-3 [&_svg]:w-3',
    md: 'gap-1 px-2.5 py-1 text-sm leading-tight [&_svg]:h-3.5 [&_svg]:w-3.5',
  }[size]

  return (
    <span
      title="Premium member"
      className={cn(
        'inline-flex shrink-0 items-center rounded-full font-semibold tracking-wide',
        'bg-gradient-to-r from-amber-500 to-yellow-400 text-white shadow-sm',
        'dark:from-amber-400 dark:to-yellow-300 dark:text-gray-900',
        styles,
        className,
      )}
    >
      <CrownSimple weight="fill" />
      PRO
    </span>
  )
}
