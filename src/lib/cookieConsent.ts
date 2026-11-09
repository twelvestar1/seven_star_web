import { ApiError, api } from './api'

export const COOKIE_CONSENT_KEY = 'ss-cookie-consent'
export const COOKIE_POLICY_VERSION = '2026-11-09'

export type CookieChoice = 'accepted' | 'essential'

export function getStoredCookieConsent(): CookieChoice | null {
  const value = localStorage.getItem(COOKIE_CONSENT_KEY)
  if (value === 'accepted' || value === 'essential') {
    return value
  }
  return null
}

export function storeCookieConsent(choice: CookieChoice): void {
  localStorage.setItem(COOKIE_CONSENT_KEY, choice)
}

export async function postCookieConsent(choice: CookieChoice): Promise<void> {
  try {
    await api('/consents', {
      method: 'POST',
      body: JSON.stringify({
        type: 'cookies',
        granted: choice === 'accepted',
        policyVersion: COOKIE_POLICY_VERSION,
      }),
    })
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status >= 500)) {
      return
    }
    if (e instanceof TypeError) {
      return
    }
    throw e
  }
}
