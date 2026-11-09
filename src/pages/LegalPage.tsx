import { PublicShell } from '../components/layout/PublicShell'
import { PageHeader } from '../components/ui/PageHeader'

export function PrivacyPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl py-10">
        <PageHeader
          title="Privacy policy"
          description="Placeholder client copy — legal review required before launch."
        />
        <div className="prose-like mt-8 space-y-4 text-base text-ink-muted">
          <p>
            7 STAR explains here how personal data is collected, used, and
            shared for students aged 16–18, parents, and companies. Final
            wording will be supplied by the client.
          </p>
          <p>
            We record cookie and privacy consents with a timestamp and policy
            version. Public career profiles are opt-in and never show email,
            phone, age, or school.
          </p>
          <p>
            For questions, contact the 7 STAR team using the address provided in
            the published policy.
          </p>
        </div>
      </article>
    </PublicShell>
  )
}

export function TermsPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl py-10">
        <PageHeader
          title="Terms of use"
          description="Placeholder client copy — legal review required before launch."
        />
        <div className="mt-8 space-y-4 text-base text-ink-muted">
          <p>
            These terms govern use of the 7 STAR platform, including surveys,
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
