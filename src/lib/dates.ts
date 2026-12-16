/** Local calendar date as YYYY-MM-DD (for `<input type="date">`). */
export function todayIsoDate(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isPastIsoDate(value: string, now = new Date()): boolean {
  if (!value) return false
  return value < todayIsoDate(now)
}

/** Locale date + time, e.g. "16 Dec 2026, 13:40". */
export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** User-facing submission timestamp, e.g. "Submitted 16 Dec 2026, 13:40". */
export function formatSubmittedAt(
  value: string | Date | null | undefined,
): string | null {
  const formatted = formatDateTime(value)
  return formatted === '—' ? null : `Submitted ${formatted}`
}
