import { useId, type InputHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label: string
  helperText?: string
  error?: string
  hideLabel?: boolean
}

export function Input({
  label,
  helperText,
  error,
  hideLabel,
  className,
  required,
  ...props
}: InputProps) {
  const id = useId()
  const describedBy = error
    ? `${id}-error`
    : helperText
      ? `${id}-helper`
      : undefined

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className={cn(
          'text-sm font-semibold text-ink',
          hideLabel && 'sr-only',
        )}
      >
        {label}
        {required ? <span className="text-danger"> *</span> : null}
      </label>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'min-h-11 w-full rounded-md border bg-surface px-3 text-base text-ink',
          error ? 'border-danger' : 'border-line',
          'placeholder:text-ink-subtle',
          className,
        )}
        {...props}
      />
      {helperText && !error ? (
        <p id={`${id}-helper`} className="text-sm text-ink-muted">
          {helperText}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
