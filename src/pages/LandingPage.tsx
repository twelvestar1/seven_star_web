/**
 * Landing — mobile-first split hero, keyword copy, subtle motion.
 */
import { Link } from 'react-router-dom'
import { ArrowRightIcon } from '@phosphor-icons/react/ArrowRight'
import { PublicShell } from '../components/layout/PublicShell'
import { Button } from '../components/ui/Button'

const STEPS = [
  {
    n: '01',
    title: 'Start with you',
    body: 'A short strengths questionnaire — no account needed — to discover what you are naturally good at.',
  },
  {
    n: '02',
    title: 'Match to educational projects',
    body: 'See company briefs ranked to your strengths. Under-18s need parent or guardian approval before starting.',
  },
  {
    n: '03',
    title: 'Build your career portfolio',
    body: 'Earn ratings and sandwich reviews. Keep your profile private, or opt in to a public career page.',
  },
] as const

const AUDIENCES = [
  {
    title: 'Students 16–18',
    body: 'Explore strengths, complete real educational projects, and grow a portfolio employers can trust.',
    to: '/survey',
    cta: 'Take the strengths survey',
  },
  {
    title: 'Parents & guardians',
    body: 'Approve projects with clear context. You stay in control of participation and public visibility.',
    to: '/register?role=parent',
    cta: 'Create a parent account',
  },
  {
    title: 'Companies',
    body: 'Post labelled briefs, review submissions, pay students directly. 12 Star Learning tracks status — never holds funds.',
    to: '/register?role=company',
    cta: 'Register your company',
  },
] as const

export function LandingPage() {
  return (
    <PublicShell hero>
      <main>
        {/* —— Hero: short image band &lt; lg; desktop = copy in max-w-6xl + full-bleed photo —— */}
        <section className="relative overflow-hidden bg-paper">
          {/* Desktop photo — right half of viewport, height from copy */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 overflow-hidden lg:block"
          >
            <img
              src="/images/hero-careers.jpg"
              alt=""
              className="h-full w-full object-cover object-center animate-[heroFade_800ms_ease-out]"
            />
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-paper via-paper/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-l from-ink/10 to-transparent" />
          </div>

          {/* Mobile / tablet image band */}
          <div className="relative h-[13.5rem] overflow-hidden sm:h-[15rem] md:h-[15.5rem] lg:hidden">
            <img
              src="/images/hero-careers.jpg"
              alt=""
              className="h-full w-full object-cover object-[center_28%] animate-[heroFade_700ms_ease-out]"
            />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-paper to-transparent" />
          </div>

          {/* Copy — same max width as header/footer */}
          <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-5 sm:px-6 sm:pb-12 sm:pt-6 lg:grid lg:min-h-[28rem] lg:grid-cols-2 lg:items-center lg:px-8 lg:py-16 xl:min-h-[32rem] xl:py-20">
            <div className="w-full max-w-xl lg:max-w-md xl:max-w-lg">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-brand animate-[fadeRise_400ms_ease-out]">
                Strengths → Possibilities
              </p>

              <h1 className="mt-2.5 font-display text-[2.05rem] font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:mt-3 sm:text-[2.75rem] lg:text-[3rem] xl:text-[3.25rem] animate-[fadeRise_450ms_ease-out]">
                Find your{' '}
                <span className="text-brand">ideal future.</span>
              </h1>

              <p className="mt-3.5 text-base leading-relaxed text-ink-muted sm:mt-4 sm:text-lg animate-[fadeRise_500ms_ease-out]">
                Discover what you&apos;re naturally good at, then match to
                educational projects from verified companies. Built for students
                aged{' '}
                <strong className="font-semibold text-ink">16–18</strong>.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 md:flex-row md:gap-3 animate-[fadeRise_550ms_ease-out]">
                <Button to="/survey" className="w-full md:w-auto md:min-w-[11rem]">
                  Take the survey
                  <ArrowRightIcon size={18} weight="bold" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  to="/register?role=student"
                  className="w-full md:w-auto md:min-w-[11rem]"
                >
                  Student sign up
                </Button>
              </div>

              <ul className="mt-6 space-y-2 border-t border-line pt-5 text-sm text-ink-muted sm:mt-7 sm:space-y-2.5 animate-[fadeRise_600ms_ease-out]">
                <li className="flex gap-2">
                  <span className="font-bold text-brand" aria-hidden="true">
                    ·
                  </span>
                  No account needed to start your strengths profile
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-brand" aria-hidden="true">
                    ·
                  </span>
                  Parent approval before under-18 projects begin
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-brand" aria-hidden="true">
                    ·
                  </span>
                  Career portfolio stays private until you opt in
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* —— How it works —— */}
        <section className="bg-surface py-14 sm:py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-brand">
                How 12 Star Learning works
              </p>
              <h2 className="mt-3 font-display text-[1.75rem] font-semibold tracking-[-0.03em] text-ink sm:text-3xl md:text-4xl">
                Start with you. Grow a career portfolio.
              </h2>
            </div>

            <ol className="mt-10 grid gap-0 border-t border-line sm:mt-12 md:mt-14 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li
                  key={step.n}
                  className={
                    i > 0
                      ? 'border-t border-line py-7 md:border-t-0 md:border-l md:px-8 md:py-10'
                      : 'py-7 md:py-10 md:pr-8'
                  }
                >
                  <p className="font-display text-sm font-semibold text-brand">
                    {step.n}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold tracking-tight text-ink sm:mt-3 sm:text-xl">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-muted sm:mt-3">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-6 md:mt-8">
              <Button to="/survey" className="w-full sm:w-auto">
                Start your strengths profile
              </Button>
            </div>
          </div>
        </section>

        {/* —— Roles —— */}
        <section className="border-t border-line bg-paper py-14 sm:py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-xl">
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-brand">
                  Who it&apos;s for
                </p>
                <h2 className="mt-3 font-display text-[1.75rem] font-semibold tracking-[-0.03em] text-ink sm:text-3xl md:text-4xl">
                  One platform. Three clear paths.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-ink-muted md:text-right">
                Students explore. Parents approve. Companies post educational
                projects and review real work.
              </p>
            </div>

            <div className="mt-10 grid gap-3 sm:mt-12 sm:gap-4 md:grid-cols-3 md:gap-px md:overflow-hidden md:rounded-2xl md:border md:border-line md:bg-line">
              {AUDIENCES.map((item) => (
                <article
                  key={item.title}
                  className="flex flex-col rounded-2xl border border-line bg-surface p-6 sm:p-7 md:rounded-none md:border-0 md:p-8"
                >
                  <h3 className="font-display text-lg font-semibold text-ink sm:text-xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-ink-muted">
                    {item.body}
                  </p>
                  <Link
                    to={item.to}
                    className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand underline-offset-4 transition-colors hover:underline sm:mt-8"
                  >
                    {item.cta}
                    <ArrowRightIcon size={16} weight="bold" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* —— Closing CTA (dark) —— */}
        <section className="border-t border-line bg-ink py-14 text-white sm:py-16 md:py-20">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
            <div className="max-w-xl">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-white/55">
                Career discovery for ages 16–18
              </p>
              <h2 className="mt-3 font-display text-[1.75rem] font-semibold tracking-[-0.03em] sm:text-3xl md:text-4xl">
                Your next step starts with a strengths survey.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/75">
                Private by default. Parent-approved when it matters. Educational
                projects that build a real career portfolio.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button variant="inverse" to="/survey" className="w-full sm:w-auto">
                Take the survey
              </Button>
              <Button
                variant="ghostDark"
                to="/privacy"
                className="w-full sm:w-auto"
              >
                Privacy basics
              </Button>
            </div>
          </div>
        </section>
      </main>
    </PublicShell>
  )
}
