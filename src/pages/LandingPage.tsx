/**
 * VIS-01 landing — first viewport only (DESIGN_GUIDE §9).
 */
import { PublicShell } from '../components/layout/PublicShell'
import { Button } from '../components/ui/Button'

export function LandingPage() {
  return (
    <PublicShell hero>
      <main className="relative min-h-dvh overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(98,38,176,0.10),_transparent_55%),linear-gradient(180deg,_var(--color-paper)_0%,_#F0EAFB_100%)]"
        />

        <div className="relative mx-auto flex min-h-dvh max-w-6xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-display text-4xl font-semibold tracking-tight text-brand md:text-5xl">
            7 STAR
          </p>

          <h1 className="mt-6 max-w-2xl font-display text-3xl font-semibold leading-tight text-ink md:text-4xl">
            Discover careers through real projects
          </h1>

          <p className="mt-4 max-w-xl text-base text-ink-muted md:text-lg">
            A career platform for students aged 16–18 — survey, company projects,
            constructive feedback, and an opt-in career profile.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button to="/survey">Take the survey</Button>
            <Button variant="secondary" to="/register?role=student">
              Create a student account
            </Button>
          </div>
        </div>
      </main>
    </PublicShell>
  )
}
