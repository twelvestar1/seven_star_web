import { cn } from '../../lib/cn'

export type ChoiceOption = {
  value: string
  label: string
  hint?: string
}

type SingleProps = {
  multiple?: false
  value: string
  onChange: (value: string) => void
}

type MultiProps = {
  multiple: true
  value: string[]
  onChange: (value: string[]) => void
}

export function ChoiceCards({
  name,
  options,
  value,
  onChange,
  columns = 1,
  multiple = false,
}: {
  name: string
  options: ChoiceOption[]
  columns?: 1 | 2
} & (SingleProps | MultiProps)) {
  const selectedSet = new Set(
    multiple ? (value as string[]) : value ? [value as string] : [],
  )

  function toggle(optValue: string) {
    if (!multiple) {
      ;(onChange as (value: string) => void)(optValue)
      return
    }
    const current = value as string[]
    const next = selectedSet.has(optValue)
      ? current.filter((v) => v !== optValue)
      : [...current, optValue]
    ;(onChange as (value: string[]) => void)(next)
  }

  return (
    <div
      role={multiple ? 'group' : 'radiogroup'}
      aria-label={name}
      className={cn('grid gap-3', columns === 2 && 'sm:grid-cols-2')}
    >
      {options.map((opt) => {
        const selected = selectedSet.has(opt.value)
        return (
          <button
            key={opt.value}
            type="button"
            role={multiple ? 'checkbox' : 'radio'}
            aria-checked={selected}
            onClick={() => toggle(opt.value)}
            className={cn(
              'group flex w-full items-center gap-3.5 rounded-xl border bg-surface px-4 py-3.5 text-left',
              'transition-[border-color,background-color,box-shadow,transform] duration-200 ease-out',
              'active:scale-[0.985] active:duration-100 motion-reduce:active:scale-100',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
              selected
                ? 'border-brand bg-accent-subtle/60 shadow-[0_1px_0_rgba(0,0,0,0.02),0_4px_14px_-6px_rgba(0,0,0,0.12)]'
                : 'border-line hover:border-ink/20 hover:bg-paper',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'relative grid size-[1.125rem] shrink-0 place-items-center border-[1.5px] transition-colors duration-200',
                multiple ? 'rounded-[0.3rem]' : 'rounded-full',
                selected
                  ? 'border-brand bg-brand'
                  : 'border-ink/25 group-hover:border-ink/40',
              )}
            >
              {multiple ? (
                <svg
                  viewBox="0 0 12 12"
                  className={cn(
                    'size-2.5 text-white transition-opacity duration-150',
                    selected ? 'opacity-100' : 'opacity-0',
                  )}
                  aria-hidden
                >
                  <path
                    d="M2.5 6.2 4.8 8.5 9.5 3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <span
                  className={cn(
                    'size-2 rounded-full bg-brand transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)]',
                    selected ? 'scale-100' : 'scale-0',
                  )}
                />
              )}
            </span>
            <span className="min-w-0">
              <span className="block text-base font-semibold text-ink">
                {opt.label}
              </span>
              {opt.hint ? (
                <span className="mt-0.5 block text-sm text-ink-muted">
                  {opt.hint}
                </span>
              ) : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}
