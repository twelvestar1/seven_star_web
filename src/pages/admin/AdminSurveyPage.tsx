import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'

export function AdminSurveyPage() {
  return (
    <AppShell>
      <PageHeader
        title="Survey & labels"
        description="Edit question copy and field labels used for suggestions."
      />

      <p className="mt-8 text-ink-muted">
        Question editor connects to <code className="text-ink">PUT /admin/survey/questions</code>{' '}
        when the backend is ready.
      </p>

      <Button type="button" variant="secondary" className="mt-6">
        Save changes
      </Button>
    </AppShell>
  )
}
