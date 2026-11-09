/**
 * VIS-01 landing — first viewport only (DESIGN_GUIDE §9).
 * Brand, one headline, one support line, one CTA group, one visual plane.
 */
export function LandingPage() {
  return (
    <main className="relative min-h-dvh overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(11,31,51,0.06),_transparent_55%),linear-gradient(180deg,_#F5F7FA_0%,_#EEF2F6_100%)]"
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
          <a
            href="#survey"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-5 text-base font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            Take the survey
          </a>
          <a
            href="#resources"
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-surface px-5 text-base font-semibold text-ink transition-colors hover:bg-paper"
          >
            Explore free resources
          </a>
        </div>
      </div>
    </main>
  )
}
