/**
 * Public social profiles — replace hrefs when client handles are confirmed.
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
