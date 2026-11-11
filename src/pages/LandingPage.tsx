/**
 * VIS-01 landing — first viewport only for brand/headline/CTA (DESIGN_GUIDE §9).
 * Secondary content starts below the fold.
 */
import { PublicShell } from '../components/layout/PublicShell'
import { Button } from '../components/ui/Button'
import { USE_DUMMY_DATA } from '../lib/config'

export function LandingPage() {
  return (
    <PublicShell hero>
      <main>
        <section className="relative min-h-dvh overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(98,38,176,0.12),_transparent_55%),linear-gradient(180deg,_var(--color-paper)_0%,_#F0EAFB_100%)]"
          />

          <div className="relative mx-auto flex min-h-dvh max-w-6xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
            <p className="font-display text-4xl font-semibold tracking-tight text-brand md:text-5xl animate-[fadeRise_220ms_ease-out]">
              7 STAR
            </p>

            <h1 className="mt-6 max-w-2xl font-display text-3xl font-semibold leading-tight text-ink md:text-4xl animate-[fadeRise_220ms_ease-out]">
              Discover careers through real projects
            </h1>

            <p className="mt-4 max-w-xl text-base text-ink-muted md:text-lg animate-[fadeRise_220ms_ease-out]">
              A career platform for students aged 16–18 — survey, company
              projects, constructive feedback, and an opt-in career profile.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center animate-[fadeRise_220ms_ease-out]">
              <Button to="/survey">Take the survey</Button>
              <Button variant="secondary" to="/register?role=student">
                Create a student account
              </Button>
            </div>

            {USE_DUMMY_DATA ? (
              <p className="mt-6 text-sm text-ink-subtle">
                UI preview mode is on —{' '}
                <a href="/login" className="text-teal hover:underline">
                  try a demo role
                </a>
                .
              </p>
            ) : null}
          </div>
        </section>

        <section className="border-t border-line bg-surface py-12 md:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-semibold text-ink md:text-3xl">
              How it works
            </h2>
            <p className="mt-3 max-w-2xl text-ink-muted">
              Take a short survey, get suggested company projects, complete the
              work, and grow from sandwich-style reviews — with parent approval
              when you are under 18.
            </p>
            <div className="mt-8">
              <Button variant="tertiary" to="/login">
                Log in to your dashboard
              </Button>
            </div>
          </div>
        </section>
      </main>
    </PublicShell>
  )
}
