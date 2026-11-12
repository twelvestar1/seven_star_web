/**
 * VIS-01 landing — first viewport: brand, headline, support, CTA, full-bleed visual.
 * Richer story lives below the fold (DESIGN_GUIDE §§2, 9, 10).
 * Mobile chrome: PublicShell sticky/absolute header + hamburger drawer.
 */
import { PublicShell } from '../components/layout/PublicShell'
import { Button } from '../components/ui/Button'

const STEPS = [
  {
    n: '01',
    title: 'Take the survey',
    body: 'A short, anonymous questionnaire — no account required — to surface projects that fit how you like to work.',
  },
  {
    n: '02',
    title: 'Complete a real brief',
    body: 'Start a company project, get parent approval if you are under 18, then submit work for a constructive review.',
  },
  {
    n: '03',
    title: 'Grow your profile',
    body: 'Ratings and sandwich feedback build your private career profile. Public visibility stays opt-in.',
  },
] as const

const AUDIENCES = [
  {
    title: 'Students (16–18)',
    body: 'Discover careers through real briefs, not guesswork — with clear next steps at every stage.',
  },
  {
    title: 'Parents',
    body: 'Approve each project with enough context. Decline is always as clear as approve — no pressure tricks.',
  },
  {
    title: 'Companies',
    body: 'Post labelled projects, review submissions in sandwich format, and track student pay status without holding funds.',
  },
] as const

function StarMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20 2.5 L23.2 14.2 L35.5 14.2 L25.6 21.4 L29 33.5 L20 26.8 L11 33.5 L14.4 21.4 L4.5 14.2 L16.8 14.2 Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function LandingPage() {
  return (
    <PublicShell hero>
      <main>
        {/* —— First viewport (VIS-01 only) —— */}
        <section className="relative min-h-dvh overflow-hidden">
          <img
            src="/images/hero-careers.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden bg-[linear-gradient(105deg,_rgba(250,248,255,0.98)_0%,_rgba(250,248,255,0.95)_42%,_rgba(250,248,255,0.72)_62%,_rgba(33,20,58,0.4)_100%)] md:block"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,_rgba(250,248,255,0.97)_0%,_rgba(250,248,255,0.94)_58%,_rgba(33,20,58,0.42)_100%)] md:hidden"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(98,38,176,0.14),_transparent_50%)]"
          />

          <div className="relative mx-auto flex min-h-dvh max-w-6xl flex-col px-4 pt-14 sm:px-6 sm:pt-16 lg:px-8">
            <div className="flex flex-1 flex-col justify-center py-12 md:py-20">
              <div className="flex items-center gap-3 animate-[fadeRise_220ms_ease-out]">
                <StarMark className="h-8 w-8 shrink-0 text-brand md:h-10 md:w-10" />
                <p className="font-display text-3xl font-semibold tracking-tight text-brand sm:text-4xl md:text-5xl">
                  7 STAR
                </p>
              </div>

              <h1 className="mt-5 max-w-xl font-display text-[1.75rem] font-semibold leading-[1.15] text-ink sm:text-3xl md:mt-6 md:max-w-2xl md:text-5xl animate-[fadeRise_240ms_ease-out]">
                Discover careers through real projects
              </h1>

              <p className="mt-4 max-w-md text-base leading-relaxed text-ink-muted md:mt-5 md:max-w-lg md:text-lg animate-[fadeRise_260ms_ease-out]">
                Built for students aged 16–18 — a short survey, company briefs,
                constructive reviews, and an opt-in career profile.
              </p>

              <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:mt-9 sm:max-w-none sm:flex-row sm:items-center animate-[fadeRise_280ms_ease-out]">
                <Button to="/survey" className="w-full sm:w-auto sm:min-w-[11rem]">
                  Take the survey
                </Button>
                <Button
                  variant="secondary"
                  to="/register?role=student"
                  className="w-full shadow-sm sm:w-auto sm:min-w-[11rem]"
                >
                  Create a student account
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* —— How it works —— */}
        <section className="relative overflow-hidden bg-paper py-16 md:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-accent-subtle/80 blur-3xl"
          />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <p className="text-sm font-semibold uppercase tracking-wide text-brand">
              The journey
            </p>
            <h2 className="mt-2 max-w-xl font-display text-3xl font-semibold text-ink md:text-4xl">
              How it works
            </h2>
            <p className="mt-4 max-w-2xl text-ink-muted">
              Progress over polish theatre — always know the next step, from
              first survey answer to an approved review.
            </p>

            <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
              {STEPS.map((step, i) => (
                <li
                  key={step.n}
                  className="relative animate-[fadeRise_220ms_ease-out]"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <span className="font-display text-4xl font-semibold text-accent-subtle md:text-5xl">
                    {step.n}
                  </span>
                  <h3 className="mt-3 text-xl font-semibold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted md:text-base">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* —— Who it’s for —— */}
        <section className="border-t border-line bg-surface py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl">
              Built for every role in the journey
            </h2>
            <p className="mt-3 max-w-2xl text-ink-muted">
              Same brand language for everyone — differentiated by structure and
              clear role labels, not rainbow themes.
            </p>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {AUDIENCES.map((item) => (
                <div key={item.title} className="border-l-2 border-brand/30 pl-5">
                  <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted md:text-base">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* —— Trust —— */}
        <section className="relative overflow-hidden border-t border-line bg-paper py-16 md:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_rgba(98,38,176,0.08),_transparent_55%)]"
          />
          <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <StarMark className="mx-auto h-8 w-8 text-brand" />
            <h2 className="mt-4 font-display text-2xl font-semibold text-ink md:text-3xl">
              Trust by default
            </h2>
            <p className="mt-4 text-ink-muted">
              Under-18 participation needs parent approval. Public career pages
              are private until you opt in. Companies never see your email, age,
              or school when reviewing work — and 7 STAR never holds student
              compensation.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button to="/survey">Start with the survey</Button>
              <Button variant="secondary" to="/privacy">
                Read privacy basics
              </Button>
            </div>
          </div>
        </section>
      </main>
    </PublicShell>
  )
}
