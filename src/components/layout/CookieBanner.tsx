import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import {
  getStoredCookieConsent,
  postCookieConsent,
  storeCookieConsent,
  type CookieChoice,
} from '../../lib/cookieConsent'

function clearBannerOffset() {
  document.documentElement.style.removeProperty('--ss-cookie-banner-offset')
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false)
  const bannerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setVisible(getStoredCookieConsent() === null)
  }, [])

  useLayoutEffect(() => {
    if (!visible) {
      clearBannerOffset()
      return
    }

    const el = bannerRef.current
    if (!el) return

    const sync = () => {
      const height = `${Math.ceil(el.getBoundingClientRect().height)}px`
      document.documentElement.style.setProperty(
        '--ss-cookie-banner-offset',
        height,
      )
    }
    sync()

    const observer = new ResizeObserver(sync)
    observer.observe(el)
    window.addEventListener('resize', sync)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', sync)
      clearBannerOffset()
    }
  }, [visible])

  async function choose(choice: CookieChoice) {
    storeCookieConsent(choice)
    setVisible(false)
    clearBannerOffset()
    await postCookieConsent(choice)
  }

  if (!visible) {
    return null
  }

  return (
    <>
      {/* In-flow spacer: fixed banner overlays this, content can scroll clear */}
      <div
        aria-hidden="true"
        className="shrink-0"
        style={{ height: 'var(--ss-cookie-banner-offset, 0px)' }}
      />
      <div
        ref={bannerRef}
        role="dialog"
        aria-labelledby="cookie-banner-title"
        aria-describedby="cookie-banner-desc"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface px-4 py-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(33,20,58,0.06)] sm:px-6"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="min-w-0 sm:max-w-xl md:max-w-2xl">
            <p id="cookie-banner-title" className="text-sm font-semibold text-ink">
              Cookies on 12 Star Learning
            </p>
            <p
              id="cookie-banner-desc"
              className="mt-0.5 text-xs leading-snug text-ink-muted"
            >
              Essential cookies keep you signed in. Optional analytics help us
              improve.{' '}
              <Link
                to="/privacy"
                className="font-semibold text-brand underline-offset-2 hover:underline"
              >
                Privacy policy
              </Link>
            </p>
          </div>
          <div className="flex w-full shrink-0 flex-row items-stretch gap-2 sm:w-auto">
            <Button
              variant="secondary"
              type="button"
              className="h-10 min-h-10 flex-1 px-3 text-sm sm:flex-none sm:px-4"
              onClick={() => void choose('essential')}
            >
              Essential cookies
            </Button>
            <Button
              type="button"
              className="h-10 min-h-10 flex-1 px-3 text-sm sm:flex-none sm:px-4"
              onClick={() => void choose('accepted')}
            >
              Accept all
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
