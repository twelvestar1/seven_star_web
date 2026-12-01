import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { CalendarBlankIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { cn } from '../../lib/cn'
import { todayIsoDate } from '../../lib/dates'
import { FormField } from './FormField'

function toDate(iso: string | undefined): Date | undefined {
  if (!iso) return undefined
  const parts = iso.split('-').map(Number)
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return undefined
  const [y, m, d] = parts
  return new Date(y, m - 1, d)
}

function toIso(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatDisplay(iso: string): string {
  const d = toDate(iso)
  if (!d) return ''
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

type Props = {
  label: string
  name: string
  value?: string
  defaultValue?: string
  /** Month the calendar opens on when nothing is selected (ISO date). */
  initialMonth?: string
  tip?: string
  description?: string
  error?: string
  required?: boolean
  className?: string
  disallowPast?: boolean
  min?: string
  max?: string
  onChange?: (e: { target: { name: string; value: string } }) => void
}

export function DateField({
  label,
  name,
  value,
  defaultValue,
  initialMonth,
  tip,
  description,
  error,
  required,
  className,
  disallowPast = true,
  min,
  max,
  onChange,
}: Props) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [internalValue, setInternalValue] = useState(defaultValue ?? '')
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const isControlled = value !== undefined
  const currentValue = isControlled ? value : internalValue

  const minDate = toDate(min ?? (disallowPast ? todayIsoDate() : undefined))
  const maxDate = toDate(max)
  const selected = toDate(currentValue)

  const now = new Date()
  const earliest =
    minDate && selected && selected < minDate ? selected : minDate
  const startMonth = earliest ?? new Date(now.getFullYear() - 100, 0)
  const endMonth = maxDate ?? new Date(now.getFullYear() + 10, 11)

  const updateValue = useCallback(
    (next: string) => {
      if (!isControlled) setInternalValue(next)
      onChange?.({ target: { name, value: next } })
    },
    [isControlled, name, onChange],
  )

  const handleSelect = useCallback(
    (day: Date | undefined) => {
      if (!day) return
      updateValue(toIso(day))
      setOpen(false)
      requestAnimationFrame(() => triggerRef.current?.focus())
    },
    [updateValue],
  )

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    function onClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  const disabled = [
    minDate ? { before: minDate } : undefined,
    maxDate ? { after: maxDate } : undefined,
  ].filter(Boolean) as Array<{ before: Date } | { after: Date }>

  return (
    <FormField
      label={label}
      tip={tip}
      description={description}
      required={required}
      error={error}
    >
      <input type="hidden" name={name} value={currentValue} />
      <div ref={containerRef} className={cn('relative', className)}>
        <div className="relative flex items-center">
          <button
            ref={triggerRef}
            id={id}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-invalid={error ? true : undefined}
            onClick={() => setOpen((o) => !o)}
            className={cn(
              'flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md border bg-surface py-2 pr-3 pl-3 text-left text-base transition-[border-color,box-shadow] duration-200',
              !required && currentValue ? 'pr-16' : 'pr-3',
              error
                ? 'border-danger'
                : 'border-line focus-visible:border-brand/40 focus-visible:shadow-[0_0_0_3px_rgba(98,38,176,0.12)]',
            )}
          >
            <CalendarBlankIcon
              className="h-5 w-5 shrink-0 text-brand/70"
              weight="duotone"
              aria-hidden
            />
            {currentValue ? (
              <span className="text-ink">{formatDisplay(currentValue)}</span>
            ) : (
              <span className="text-ink-subtle">Pick a date</span>
            )}
          </button>
          {!required && currentValue ? (
            <button
              type="button"
              onClick={() => updateValue('')}
              className="absolute right-2 rounded px-2 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-accent-subtle hover:text-brand"
            >
              Clear
            </button>
          ) : null}
        </div>

        {open ? (
          <div
            role="dialog"
            aria-label="Choose date"
            className="absolute left-0 z-30 mt-1.5 animate-[fadeSlide_0.2s_ease-out] rounded-xl border border-line bg-surface p-3 shadow-[0_8px_30px_-8px_rgba(0,0,0,0.2)]"
          >
            <DayPicker
              mode="single"
              captionLayout="dropdown"
              startMonth={startMonth}
              endMonth={endMonth}
              selected={selected}
              onSelect={handleSelect}
              defaultMonth={selected ?? toDate(initialMonth) ?? minDate ?? maxDate ?? now}
              disabled={disabled}
              showOutsideDays
              fixedWeeks
              components={{
                Chevron: ({ orientation }) =>
                  orientation === 'left' ? (
                    <CaretLeftIcon weight="bold" className="h-4 w-4" />
                  ) : (
                    <CaretRightIcon weight="bold" className="h-4 w-4" />
                  ),
              }}
              classNames={{
                months: 'relative',
                month_caption: 'flex justify-center items-center h-10 px-9',
                caption_label: 'sr-only',
                dropdowns: 'flex items-center gap-1.5',
                dropdown_root: 'relative inline-flex items-center',
                dropdown:
                  'cursor-pointer rounded-md border border-line bg-surface px-2 py-1 text-sm font-semibold text-ink focus-visible:border-brand/40 focus-visible:outline-none',
                nav: 'pointer-events-none absolute inset-x-0 top-0 flex h-10 items-center justify-between',
                button_previous: cn(
                  'pointer-events-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-ink-muted',
                  'hover:bg-accent-subtle hover:text-brand transition-colors',
                ),
                button_next: cn(
                  'pointer-events-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-ink-muted',
                  'hover:bg-accent-subtle hover:text-brand transition-colors',
                ),
                weekdays: 'flex',
                weekday: 'w-9 text-center text-xs font-medium text-ink-subtle py-1',
                week: 'flex',
                day: 'p-0',
                day_button: cn(
                  'inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-sm transition-colors',
                  'hover:bg-accent-subtle hover:text-brand',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
                ),
                selected: '!bg-accent !text-white !hover:bg-accent-hover rounded-md',
                today: 'font-bold text-brand',
                outside: 'text-ink-subtle/40',
                disabled: 'text-ink-subtle/30 cursor-not-allowed hover:bg-transparent hover:text-ink-subtle/30',
              }}
            />
          </div>
        ) : null}
      </div>
    </FormField>
  )
}
