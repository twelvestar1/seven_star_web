import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'
import { getDummyProject } from '../../data/dummy'
import { USE_DUMMY_DATA } from '../../lib/config'

export function ProjectDetailPage() {
  const { projectId } = useParams()
  const project = USE_DUMMY_DATA ? getDummyProject(projectId) : null
  const [started, setStarted] = useState(false)

  if (!project) {
    return (
      <AppShell>
        <PageHeader title="Project" description="Loading project details…" />
      </AppShell>
    )
  }

  return (
    <AppShell>
      <PageHeader
        title={project.title}
        description={`${project.company} · ${project.field} · ${project.deadlineLabel}`}
        actions={
          <Chip tone={project.isPaid ? 'success' : 'neutral'}>
            {project.isPaid ? `Paid ${project.compensation}` : 'Unpaid'}
          </Chip>
        }
      />

      <div className="mt-8 max-w-3xl space-y-6">
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-subtle">
            About this project
          </h2>
          <p className="mt-2 text-base text-ink-muted">{project.description}</p>
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-subtle">
            Deliverables
          </h2>
          <p className="mt-2 text-base text-ink-muted">{project.deliverables}</p>
        </section>

        <div className="flex flex-wrap gap-2">
          {project.labels.map((label) => (
            <Chip key={label}>{label}</Chip>
          ))}
        </div>

        <Alert variant="info" title="Under 18?">
          A parent must approve this project before you can submit work. We will
          email them with the full brief — no dark patterns, Approve and Decline
          are equally clear.
        </Alert>

        {started ? (
          <Alert variant="warning" title="Awaiting parent approval">
            Your request was recorded. Waiting for your parent to approve this
            project.
          </Alert>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            disabled={started}
            onClick={() => setStarted(true)}
          >
            {started ? 'Request sent' : 'Start project'}
          </Button>
          <Button
            to={`/student/projects/${project.id}/submit`}
            variant="secondary"
            disabled={!started}
          >
            Submit work
          </Button>
        </div>
      </div>
    </AppShell>
  )
}
