/**
 * Fallback public social profiles when `/public/social-links` is unavailable.
 * Live links are managed in admin Settings → Socials.
 */
export const SOCIAL_LINKS = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/',
  },
  {
    id: 'x',
    label: 'X',
    href: 'https://x.com/',
  },
] as const

export type SocialId = (typeof SOCIAL_LINKS)[number]['id']
