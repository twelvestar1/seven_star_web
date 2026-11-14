/**
 * App branding — change these to rename the product across the main web app.
 * Logos live in /public/brand/
 */
export const APP_CONFIG = {
  /** Full product name shown in titles, legal copy, emails context */
  name: '12 Star Learning',
  /** Compact name for nav / tight UI */
  shortName: '12 STAR',
  /** Browser tab / OG style title suffix */
  tagline: 'Find your ideal future',
  /** Primary mark (purple tile) — favicon, compact headers */
  logoMark: '/brand/logo-mark.png',
  /** Light tile mark — dark surfaces if needed */
  logoMarkLight: '/brand/logo-mark-light.png',
  /** Support / contact placeholder */
  supportEmail: 'hello@12starlearning.com',
  /** Separate staff console (shares the same API) */
  adminAppUrl:
    (import.meta.env.VITE_ADMIN_APP_URL as string | undefined) ??
    'http://localhost:5174',
} as const

export type AppConfig = typeof APP_CONFIG

export function appDocumentTitle(page?: string): string {
  if (!page) return `${APP_CONFIG.name} | ${APP_CONFIG.tagline}`
  return `${page} · ${APP_CONFIG.name}`
}
