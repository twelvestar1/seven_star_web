import { useState } from 'react'
import type { FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Textarea'
import { getDummyProject } from '../../data/dummy'
import { USE_DUMMY_DATA } from '../../lib/config'

export function SubmissionPage() {
  const { projectId } = useParams()
  const project = USE_DUMMY_DATA ? getDummyProject(projectId) : null
  const [done, setDone] = useState(false)

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setDone(true)
  }

  return (
    <AppShell>
      <PageHeader
        title="Submit your work"
        description={
          project
            ? `${project.title} · ${project.company}`
            : 'Send text, a link, or files for company review.'
        }
      />

      {done ? (
        <Alert variant="success" title="Submission received" className="mt-8 max-w-lg">
          The company has 5 business days to leave a rating (5–10) and sandwich
          review. You will see it on your dashboard when it is ready.
        </Alert>
      ) : (
        <form className="mt-8 max-w-lg space-y-4" onSubmit={onSubmit}>
          <Textarea
            label="What you completed"
            name="text"
            required
            rows={6}
            helperText="Describe your work clearly for the reviewer."
          />
          <Input
            label="Link (optional)"
            name="link"
            type="url"
            placeholder="https://"
          />
          <Alert variant="info">
            File uploads will use secure storage. For now, paste a link or write
            your summary above.
          </Alert>
          <Button type="submit">Submit to company</Button>
        </form>
      )}
    </AppShell>
  )
}
