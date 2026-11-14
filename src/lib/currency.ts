/** Supported payout/project currencies. When only one, UI shows read-only. */
export const PROJECT_CURRENCIES = ['USD'] as const

export type ProjectCurrency = (typeof PROJECT_CURRENCIES)[number]

export const DEFAULT_PROJECT_CURRENCY: ProjectCurrency = 'USD'
