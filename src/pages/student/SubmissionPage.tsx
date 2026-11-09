import { useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Textarea'

export function SubmissionPage() {
  const { projectId } = useParams()

  return (
    <AppShell>
      <PageHeader
        title="Submit your work"
        description={`Project ${projectId ?? ''} — upload files and add a short summary when the API is connected.`}
      />

      <form
        className="mt-8 max-w-3xl space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
        }}
      >
        <Textarea
          label="Summary"
          name="summary"
          required
          helperText="Explain what you delivered and any links the reviewer should open."
        />
        <Button type="submit">Submit for review</Button>
      </form>
    </AppShell>
  )
}
