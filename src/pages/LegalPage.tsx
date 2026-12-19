import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PublicShell } from '../components/layout/PublicShell'
import { PageHeader } from '../components/ui/PageHeader'
import { ListSkeleton } from '../components/ui/PageSkeletons'
import { api } from '../lib/api'
import {
  PRIVACY_POLICY,
  TERMS_OF_USE,
  type LegalDocument,
} from '../data/legal'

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

function LegalDocumentView({
  doc,
  siblingLabel,
  siblingTo,
}: {
  doc: LegalDocument
  siblingLabel: string
  siblingTo: string
}) {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader title={doc.title} description={doc.subtitle} />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4 text-sm text-ink-muted">
          <span>
            Last updated:{' '}
            <strong className="font-semibold text-ink">{doc.lastUpdated}</strong>
          </span>
          <Link to={siblingTo} className="font-semibold text-brand hover:underline">
            Read {siblingLabel} →
          </Link>
        </div>

        <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-muted">
          {doc.intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <nav
          aria-label="Table of contents"
          className="mt-8 rounded-lg border border-line bg-surface p-4 sm:p-5"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Contents
          </p>
          <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
            {doc.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-brand hover:underline">
                  {section.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-10 space-y-8">
          {doc.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 space-y-3">
              <h2 className="font-display text-xl font-semibold text-ink">
                {section.heading}
              </h2>

              {section.paragraphs?.map((p, i) => (
                <p key={i} className="text-base leading-relaxed text-ink-muted">
                  {p}
                </p>
              ))}

              {section.bullets ? (
                <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-ink-muted">
                  {section.bullets.map((item, i) => (
                    <li key={i}>
                      {item.lead ? (
                        <>
                          <strong className="font-semibold text-ink">{item.lead}</strong>{' '}
                        </>
                      ) : null}
                      {item.text}
                    </li>
                  ))}
                </ul>
              ) : null}

              {section.afterParagraphs?.map((p, i) => (
                <p key={i} className="text-base leading-relaxed text-ink-muted">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-lg border border-line bg-surface p-4 text-sm text-ink-muted sm:p-5">
          Questions? Contact{' '}
          <a
            href="mailto:privacy@12starlearning.com"
            className="font-semibold text-brand hover:underline"
          >
            privacy@12starlearning.com
          </a>
          .
        </div>
      </article>
    </PublicShell>
  )
}

type ApiLegalDoc = {
  slug: string
  title: string
  subtitle: string
  lastUpdated: string
  content: { intro: string[]; sections: LegalDocument['sections'] }
}

function useLegalDoc(slug: string, fallback: LegalDocument): LegalDocument {
  const { data } = useQuery({
    queryKey: ['legal', slug],
    queryFn: () => api<{ document: ApiLegalDoc }>(`/legal/${slug}`),
    staleTime: 10 * 60_000,
  })
  if (!data?.document) return fallback
  const d = data.document
  return {
    title: d.title,
    subtitle: d.subtitle,
    lastUpdated: d.lastUpdated,
    intro: d.content?.intro ?? fallback.intro,
    sections: d.content?.sections ?? fallback.sections,
  }
}

export function PrivacyPage() {
  const doc = useLegalDoc('privacy-policy', PRIVACY_POLICY)
  return (
    <LegalDocumentView doc={doc} siblingLabel="Terms of Use" siblingTo="/terms" />
  )
}

export function TermsPage() {
  const doc = useLegalDoc('terms-of-use', TERMS_OF_USE)
  return (
    <LegalDocumentView doc={doc} siblingLabel="Privacy Policy" siblingTo="/privacy" />
  )
}
