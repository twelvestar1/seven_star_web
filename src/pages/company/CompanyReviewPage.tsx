import { useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
import { Textarea } from '../../components/ui/Textarea'

const RATING_OPTIONS = Array.from({ length: 6 }, (_, i) => {
  const value = String(i + 5)
  return { value, label: value }
})

export function CompanyReviewPage() {
  const { submissionId } = useParams()

  return (
    <AppShell>
      <PageHeader
        title="Review submission"
        description={`Submission ${submissionId ?? ''} — sandwich feedback and rating 5–10.`}
      />

      <section className="mt-8 max-w-3xl space-y-4">
        <h2 className="text-lg font-semibold text-ink">Student work</h2>
        <p className="text-ink-muted">
          Summary and files will load from the API. Student content appears first
          so you can review before writing feedback.
        </p>
      </section>

      <form
        className="mt-8 max-w-3xl space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
        }}
      >
        <Select
          label="Rating (5–10)"
          name="rating"
          required
          options={RATING_OPTIONS}
        />
        <Textarea label="Praise" name="praise1" required rows={3} />
        <Textarea label="Improvement" name="improvement" required rows={3} />
        <Textarea label="Praise" name="praise2" required rows={3} />

        <Alert variant="info">
          Students approve reviews before anything appears on a public profile.
        </Alert>

        <Button type="submit">Submit review</Button>
      </form>
    </AppShell>
  )
}
