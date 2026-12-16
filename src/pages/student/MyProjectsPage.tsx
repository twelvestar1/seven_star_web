import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { ListSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { formatSubmittedAt } from '../../lib/dates'
import { DUMMY_PARTICIPATIONS } from '../../data/dummy'

type Participation = {
  id: string
  project_id: string
  status: string
  title: string
  company_name: string
  field?: string
  deadline: string | null
  submitted_at?: string | null
}

function labelForStatus(status: string): string {
  switch (status) {
    case 'awaiting_parent':
      return 'Awaiting parent approval'
    case 'approved':
      return 'Approved — ready to start'
    case 'in_progress':
      return 'In progress'
    case 'submitted':
      return 'Submitted'
    case 'requested':
      return 'Requested'
    case 'reviewed':
      return 'Reviewed'
    case 'completed':
      return 'Completed'
    default:
      return status.replace(/_/g, ' ')
  }
}

function toneForStatus(
  status: string,
): 'waiting' | 'active' | 'success' | 'neutral' {
  switch (status) {
    case 'awaiting_parent':
    case 'requested':
      return 'waiting'
    case 'reviewed':
    case 'completed':
      return 'success'
    case 'approved':
    case 'in_progress':
    case 'submitted':
      return 'active'
    default:
      return 'neutral'
  }
}

function formatDeadline(deadline: string | null | undefined): string | null {
  if (!deadline) return null
  const date = new Date(deadline)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString()
}

export function MyProjectsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['me-participations'],
    queryFn: () =>
      USE_DUMMY_DATA
        ? Promise.resolve({
            participations: DUMMY_PARTICIPATIONS.map((p) => ({
              id: p.id,
              project_id: p.projectId,
              status: p.status,
              title: p.title,
              company_name: p.company,
              deadline: null,
            })) as Participation[],
          })
        : api<{ participations: Participation[] }>('/me/participations'),
  })

  const participations = data?.participations ?? []
  const errorMessage =
    error instanceof ApiError
      ? error.message
      : error
        ? 'Could not load your projects.'
        : null

  return (
    <AppShell>
      <PageHeader
        title="My projects"
        description="Every brief you have started, with status, deadline, and submission time."
        actions={
          <Button variant="secondary" to="/student/projects">
            Project catalogue
          </Button>
        }
      />

      {errorMessage ? (
        <Alert variant="danger" title="Could not load" className="mt-6">
          {errorMessage}
        </Alert>
      ) : null}

      {isLoading ? (
        <ListSkeleton count={4} />
      ) : participations.length === 0 ? (
        <EmptyState
          className="mt-8"
          title="No projects yet"
          description="Start a brief from the catalogue. Your active work will show here."
          action={<Button to="/student/projects">Find a project</Button>}
        />
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {participations.map((p) => {
            const due = formatDeadline(p.deadline)
            return (
              <li key={p.id}>
                <Link
                  to={`/student/projects/${p.project_id}`}
                  className="flex flex-col gap-3 px-4 py-3 transition-colors hover:bg-accent-subtle/50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-medium text-ink">{p.title}</p>
                    <p className="mt-0.5 break-words text-xs text-ink-muted">
                      {p.company_name}
                      {p.field ? ` · ${p.field}` : ''}
                      {due ? ` · Due ${due}` : ' · No deadline set'}
                    </p>
                    {formatSubmittedAt(p.submitted_at) ? (
                      <p className="mt-0.5 break-words text-xs text-ink-subtle">
                        {formatSubmittedAt(p.submitted_at)}
                      </p>
                    ) : null}
                  </div>
                  <Chip tone={toneForStatus(p.status)} className="self-start">
                    {labelForStatus(p.status)}
                  </Chip>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </AppShell>
  )
}
