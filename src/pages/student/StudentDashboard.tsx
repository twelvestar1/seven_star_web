import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import {
  DUMMY_PARTICIPATIONS,
  DUMMY_SUGGESTIONS,
} from '../../data/dummy'
import { USE_DUMMY_DATA } from '../../lib/config'

function toneForStatus(
  status: (typeof DUMMY_PARTICIPATIONS)[number]['status'],
): 'waiting' | 'active' | 'success' | 'neutral' {
  switch (status) {
    case 'awaiting_parent':
      return 'waiting'
    case 'in_progress':
    case 'submitted':
      return 'active'
    case 'reviewed':
    case 'completed':
      return 'success'
    default:
      return 'neutral'
  }
}

function labelForStatus(
  status: (typeof DUMMY_PARTICIPATIONS)[number]['status'],
): string {
  switch (status) {
    case 'awaiting_parent':
      return 'Awaiting parent approval'
    case 'in_progress':
      return 'In progress'
    case 'submitted':
      return 'Submitted'
    case 'reviewed':
      return 'Reviewed'
    case 'completed':
      return 'Completed'
    default:
      return status
  }
}

export function StudentDashboard() {
  const participations = USE_DUMMY_DATA ? DUMMY_PARTICIPATIONS : []
  const suggestions = USE_DUMMY_DATA ? DUMMY_SUGGESTIONS : []
  const nextUp = participations[0]

  return (
    <AppShell>
      <PageHeader
        title="Next up"
        description="Know what to do next — approvals, submissions, and suggestions."
        actions={
          <>
            <Button variant="secondary" to="/student/projects">
              Browse projects
            </Button>
            <Button variant="tertiary" to="/student/career">
              Career profile
            </Button>
            <Button variant="tertiary" to="/student/invite-parent">
              Invite parent
            </Button>
          </>
        }
      />

      {nextUp ? (
        <Alert
          variant={
            nextUp.status === 'awaiting_parent' ? 'warning' : 'info'
          }
          title={labelForStatus(nextUp.status)}
          className="mt-6 animate-[fadeRise_200ms_ease-out]"
        >
          <p>{nextUp.nextAction}</p>
          <p className="mt-2 font-medium text-ink">
            {nextUp.title} · {nextUp.company}
          </p>
          {nextUp.status === 'in_progress' ? (
            <div className="mt-4">
              <Button to={`/student/projects/${nextUp.projectId}/submit`}>
                Submit work
              </Button>
            </div>
          ) : null}
        </Alert>
      ) : (
        <EmptyState
          className="mt-6"
          title="Nothing waiting"
          description="Browse the catalogue or retake the survey for fresh suggestions."
          action={<Button to="/student/projects">Browse projects</Button>}
        />
      )}

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-ink">Your projects</h2>
        {participations.length === 0 ? (
          <EmptyState
            className="mt-4"
            title="No projects yet"
            description="Start with a company brief that matches your interests."
            action={<Button to="/student/projects">Find a project</Button>}
          />
        ) : (
          <ul className="mt-4 space-y-3">
            {participations.map((p) => (
              <li key={p.id}>
                <Card
                  title={p.title}
                  description={`${p.company} · ${p.nextAction}`}
                  href={`/student/projects/${p.projectId}`}
                  meta={
                    <Chip tone={toneForStatus(p.status)}>
                      {labelForStatus(p.status)}
                    </Chip>
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Suggested for you</h2>
          <Button variant="tertiary" to="/survey">
            Retake survey
          </Button>
        </div>
        <ul className="mt-4 space-y-3">
          {suggestions.map((s) => (
            <li key={s.projectId}>
              <Card
                title={s.title}
                description={s.reason}
                href={`/student/projects/${s.projectId}`}
                meta={<Chip tone="active">Suggested</Chip>}
              />
            </li>
          ))}
        </ul>
      </section>
    </AppShell>
  )
}
