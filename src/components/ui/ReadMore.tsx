import { useRef, useState, useEffect } from 'react'
import { cn } from '../../lib/cn'

export function ReadMore({
  children,
  lines = 4,
  className,
}: {
  children: string
  lines?: number
  className?: string
}) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [clamped, setClamped] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    setClamped(el.scrollHeight > el.clientHeight + 1)
  }, [children, lines])

  return (
    <div>
      <p
        ref={ref}
        style={!expanded ? { WebkitLineClamp: lines } : undefined}
        className={cn(
          'whitespace-pre-wrap break-words',
          !expanded && 'overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical]',
          className,
        )}
      >
        {children}
      </p>
      {clamped ? (
        <button
          type="button"
          onClick={() => {
            setExpanded((v) => !v)
            setClamped(!expanded)
          }}
          className="mt-1.5 text-sm font-semibold text-brand hover:text-brand/80"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      ) : null}
    </div>
  )
}
