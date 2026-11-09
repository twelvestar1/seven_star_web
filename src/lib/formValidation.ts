/**
 * Client-side field validation helpers (DESIGN_GUIDE §7 Forms).
 * Errors render under the affected field via Input/Select/Textarea `error` prop.
 */

export type FieldErrors = Record<string, string>

export function hasFieldErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0
}

/** First key in insertion order — use to focus the first invalid control. */
export function firstFieldKey(errors: FieldErrors): string | undefined {
  return Object.keys(errors)[0]
}

export function focusField(name: string): void {
  const el = document.querySelector<HTMLElement>(`[name="${CSS.escape(name)}"]`)
  el?.focus()
}

export function required(
  value: string,
  message = 'This field is required.',
): string | undefined {
  if (!value.trim()) return message
  return undefined
}

export function emailField(
  value: string,
  message = 'Enter a valid email address.',
): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return 'This field is required.'
  // Practical check — server still validates with Zod
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return message
  return undefined
}

export function optionalEmail(
  value: string,
  message = 'Enter a valid email address.',
): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return message
  return undefined
}

export function usernameField(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return 'This field is required.'
  if (trimmed.length < 3 || trimmed.length > 32) {
    return 'Username must be 3–32 characters.'
  }
  if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
    return 'Use only letters, numbers, and underscores.'
  }
  return undefined
}

export function passwordField(
  value: string,
  options: { min?: number } = {},
): string | undefined {
  const min = options.min ?? 8
  if (!value) return 'This field is required.'
  if (value.length < min) return `Password must be at least ${min} characters.`
  return undefined
}

export function optionalUrl(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'Enter a valid URL (including https://).'
    }
    return undefined
  } catch {
    return 'Enter a valid URL (including https://).'
  }
}

export function collectErrors(
  checks: Array<[string, string | undefined]>,
): FieldErrors {
  const errors: FieldErrors = {}
  for (const [key, message] of checks) {
    if (message) errors[key] = message
  }
  return errors
}
