import { PublicShell } from '../components/layout/PublicShell'
import { PageHeader } from '../components/ui/PageHeader'

export function AboutPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader
          title="About 12 Star Learning"
          description="Career discovery for ages 14–21 — strengths first, then real educational projects."
        />
        <div className="mt-8 space-y-4 text-base leading-relaxed text-ink-muted">
          <p>
            12 Star Learning helps students discover what they are naturally good at, then
            match to educational projects from verified companies. The aim is a
            private-by-default career portfolio that grows with real work — not
            another generic CV builder.
          </p>
          <p>
            Parents and guardians stay in the loop: under-18 participation needs
            clear approval before projects begin. Companies post labelled briefs,
            review submissions, and pay students directly. 12 Star Learning tracks status —
            we never hold funds.
          </p>
          <p>
            We are building with privacy, parental oversight, and educational
            value at the centre.
          </p>
        </div>
      </article>
    </PublicShell>
  )
}

export function PrivacyPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader
          title="Privacy policy"
          description="How we collect, use, and protect your personal data."
        />
        <div className="prose-like mt-8 space-y-4 text-base text-ink-muted">
          <p>
            12 Star Learning collects only the personal data needed to run the
            platform for students aged 14–21, parents, and companies. We do not
            sell your data to third parties.
          </p>
          <p>
            We record cookie and privacy consents with a timestamp and policy
            version. Public career profiles are opt-in and never show email,
            phone, age, or school.
          </p>
          <p>
            For questions, contact the 12 Star Learning team at the address
            provided on this site.
          </p>
        </div>
      </article>
    </PublicShell>
  )
}

export function TermsPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader
          title="Terms of use"
          description="Rules for using the 12 Star Learning platform."
        />
        <div className="mt-8 space-y-4 text-base text-ink-muted">
          <p>
            These terms govern use of the 12 Star Learning platform, including surveys,
            projects, reviews, and optional premium features.
          </p>
          <p>
            Students under 18 need parent approval before starting paid or public
            activities. Companies must provide accurate project details and
            honour agreed compensation terms.
          </p>
          <p>Updated terms will be published here with a version date.</p>
        </div>
      </article>
    </PublicShell>
  )
}
