import { cn } from '../../lib/cn'

export type ChoiceOption = {
  value: string
  label: string
  hint?: string
}

export function ChoiceCards({
  name,
  options,
  value,
  onChange,
  columns = 1,
}: {
  name: string
  options: ChoiceOption[]
  value: string
  onChange: (value: string) => void
  columns?: 1 | 2
}) {
  return (
    <div
      role="radiogroup"
      aria-label={name}
      className={cn(
        'grid gap-3',
        columns === 2 && 'sm:grid-cols-2',
      )}
    >
      {options.map((opt) => {
        const selected = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={cn(
              'w-full rounded-xl border bg-surface px-4 py-3.5 text-left transition',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
              selected
                ? 'border-brand bg-accent-subtle/70 shadow-sm'
                : 'border-line hover:border-brand/40 hover:bg-paper',
            )}
          >
            <span className="block text-base font-semibold text-ink">
              {opt.label}
            </span>
            {opt.hint ? (
              <span className="mt-0.5 block text-sm text-ink-muted">
                {opt.hint}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
