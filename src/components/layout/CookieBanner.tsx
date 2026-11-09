import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import {
  getStoredCookieConsent,
  postCookieConsent,
  storeCookieConsent,
  type CookieChoice,
} from '../../lib/cookieConsent'

export function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(getStoredCookieConsent() === null)
  }, [])

  async function choose(choice: CookieChoice) {
    storeCookieConsent(choice)
    setVisible(false)
    await postCookieConsent(choice)
  }

  if (!visible) {
    return null
  }

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-banner-title"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface p-4 shadow-sm sm:px-6"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p id="cookie-banner-title" className="font-semibold text-ink">
            Cookies on 7 STAR
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            We use essential cookies to keep you signed in and remember your
            preferences. Optional analytics cookies help us improve the platform.{' '}
            <Link to="/privacy" className="text-teal underline-offset-2 hover:underline">
              Privacy policy
            </Link>
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="secondary" type="button" onClick={() => void choose('essential')}>
            Essential only
          </Button>
          <Button type="button" onClick={() => void choose('accepted')}>
            Accept all
          </Button>
        </div>
      </div>
    </div>
  )
}
