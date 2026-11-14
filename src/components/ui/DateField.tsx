import { useId, type InputHTMLAttributes } from 'react'
import { CalendarBlankIcon } from '@phosphor-icons/react'
import { cn } from '../../lib/cn'
import { todayIsoDate } from '../../lib/dates'
import { FormField } from './FormField'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> & {
  label: string
  tip?: string
  description?: string
  error?: string
  /** Disallow past dates (default true for deadlines). */
  disallowPast?: boolean
}

export function DateField({
  label,
  tip,
  description,
  error,
  required,
  disallowPast = true,
  className,
  min,
  ...props
}: Props) {
  const id = useId()
  const minDate = min ?? (disallowPast ? todayIsoDate() : undefined)

  return (
    <FormField
      label={label}
      tip={tip}
      description={description}
      required={required}
      error={error}
    >
      <div className="relative">
        <CalendarBlankIcon
          className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-brand/70"
          weight="duotone"
          aria-hidden
        />
        <input
          id={id}
          type="date"
          required={required}
          min={minDate}
          aria-invalid={error ? true : undefined}
          className={cn(
            'min-h-11 w-full rounded-md border bg-surface py-2 pr-3 pl-11 text-base text-ink transition-[border-color,box-shadow,transform] duration-200',
            error
              ? 'border-danger'
              : 'border-line focus-visible:border-brand/40 focus-visible:shadow-[0_0_0_3px_rgba(98,38,176,0.12)]',
            className,
          )}
          {...props}
        />
      </div>
    </FormField>
  )
}
