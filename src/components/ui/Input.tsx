import { useId, useState, type InputHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label: string
  helperText?: string
  error?: string
  hideLabel?: boolean
}

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.4 17.4 0 0 1-3.1 4.2" />
      <path d="M6.1 6.1C4 7.8 2.5 10.2 2 12s3.5 7 10 7a10.4 10.4 0 0 0 4.2-.9" />
    </svg>
  )
}

export function Input({
  label,
  helperText,
  error,
  hideLabel,
  className,
  required,
  type = 'text',
  ...props
}: InputProps) {
  const id = useId()
  const [passwordVisible, setPasswordVisible] = useState(false)
  const isPassword = type === 'password'
  const resolvedType = isPassword
    ? passwordVisible
      ? 'text'
      : 'password'
    : type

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
      <div className="relative">
        <input
          id={id}
          type={resolvedType}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'min-h-11 w-full rounded-md border bg-surface px-3 text-base text-ink',
            isPassword && 'pr-12',
            error ? 'border-danger' : 'border-line',
            'placeholder:text-ink-subtle',
            className,
          )}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            className="absolute top-1/2 right-1.5 flex min-h-9 min-w-9 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-paper hover:text-ink"
            onClick={() => setPasswordVisible((v) => !v)}
            aria-label={passwordVisible ? 'Hide password' : 'Show password'}
            aria-pressed={passwordVisible}
          >
            <EyeIcon open={passwordVisible} />
          </button>
        ) : null}
      </div>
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
