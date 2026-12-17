import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  CalendarDotsIcon,
  ClockIcon,
  StarIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { ListSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'
import { formatSubmittedAt } from '../../lib/dates'

type ProjectInfo = {
  id: string
  title: string
  field: string
  deadline: string | null
  allowLateSubmissions: boolean
  status: string
}

type SubmissionRow = {
  submission_id: string
  text: string | null
  link: string | null
  submitted_at: string
  username: string
  display_name: string
  picture_url: string | null
  review_id: string | null
  rating: number | null
  payment_status: string | null
  is_paid: boolean
  compensation_amount: number | null
  currency: string | null
}

function deadlineStatus(deadline: string | null, allowLate: boolean) {
  if (!deadline) return null
  const d = new Date(deadline)
  const now = new Date()
  d.setHours(23, 59, 59, 999)
  const isPast = now > d
  return {
    label: d.toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    isPast,
    allowLate,
  }
}

export function CompanyProjectSubmissionsPage() {
  const { projectId } = useParams()

  const { data, error, isLoading: loading } = useQuery({
    queryKey: ['company-submissions', projectId],
    queryFn: () =>
      api<{ project: ProjectInfo; submissions: SubmissionRow[] }>(
        `/company/projects/${projectId}/submissions`,
      ),
    enabled: Boolean(projectId),
  })

  const project = data?.project ?? null
  const rows = data?.submissions ?? []
  const errorMessage =
    error instanceof ApiError
      ? error.message
      : error
        ? 'Could not load submissions.'
        : null

  const reviewed = rows.filter((s) => s.review_id)
  const pending = rows.filter((s) => !s.review_id)
  const dl = project ? deadlineStatus(project.deadline, project.allowLateSubmissions) : null

  return (
    <AppShell>
      <PageHeader
        title={project?.title ?? 'Project submissions'}
        description="Review student work for this project."
        actions={
          <Button variant="tertiary" to="/company/projects">
            <ArrowLeftIcon className="h-4 w-4" /> Projects
          </Button>
        }
      />

      {/* Project context bar */}
      {project ? (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-line bg-surface px-5 py-3.5 text-sm text-ink-muted">
          <span className="rounded-md bg-accent-subtle px-2 py-0.5 text-xs font-semibold text-brand">
            {project.field}
          </span>
          {dl ? (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDotsIcon className="h-4 w-4 text-ink-subtle" aria-hidden />
              Deadline {dl.label}
              {dl.isPast ? (
                <Chip tone={dl.allowLate ? 'waiting' : 'danger'}>
                  {dl.allowLate ? 'Past · late OK' : 'Closed'}
                </Chip>
              ) : (
                <Chip tone="success">Open</Chip>
              )}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-ink-subtle">
              <CalendarDotsIcon className="h-4 w-4" aria-hidden />
              No deadline
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <UsersThreeIcon className="h-4 w-4 text-ink-subtle" aria-hidden />
            {rows.length} submission{rows.length === 1 ? '' : 's'}
          </span>
          {pending.length > 0 ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-warning">
              {pending.length} awaiting review
            </span>
          ) : null}
        </div>
      ) : null}

      {errorMessage ? (
        <Alert variant="danger" title="Something went wrong" className="mt-6">
          {errorMessage}
        </Alert>
      ) : null}

      {loading ? (
        <ListSkeleton count={4} />
      ) : rows.length === 0 ? (
        <EmptyState
          className="mt-8"
          title="No submissions yet"
          description="When students submit work, it will appear here for review."
        />
      ) : (
        <div className="mt-6 animate-page-in space-y-8">
          {/* Needs review */}
          {pending.length > 0 ? (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                <ClockIcon className="h-4 w-4" aria-hidden />
                Needs review ({pending.length})
              </h2>
              <ul className="space-y-2">
                {pending.map((s) => (
                  <SubmissionCard key={s.submission_id} row={s} />
                ))}
              </ul>
            </section>
          ) : null}

          {/* Reviewed */}
          {reviewed.length > 0 ? (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-subtle">
                <StarIcon className="h-4 w-4" aria-hidden />
                Reviewed ({reviewed.length})
              </h2>
              <ul className="space-y-2">
                {reviewed.map((s) => (
                  <SubmissionCard key={s.submission_id} row={s} />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </AppShell>
  )
}

function SubmissionCard({ row }: { row: SubmissionRow }) {
  return (
    <li>
      <Link
        to={`/company/reviews/${row.submission_id}`}
        className="group flex items-center gap-4 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-ink-subtle md:p-5"
      >
        <Avatar
          src={row.picture_url}
          name={row.display_name}
          size="sm"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink group-hover:text-brand">
            {row.display_name}{' '}
            <span className="font-normal text-ink-muted">@{row.username}</span>
          </p>
          <p className="mt-0.5 truncate text-sm text-ink-muted">
            {formatSubmittedAt(row.submitted_at)}
            {row.text ? ` · ${row.text.slice(0, 80)}${row.text.length > 80 ? '…' : ''}` : ''}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {row.review_id ? (
            <>
              <span className="text-sm font-semibold text-ink">
                {row.rating}/10
              </span>
              <Chip tone="success">Reviewed</Chip>
            </>
          ) : (
            <Chip tone="active">Needs review</Chip>
          )}
          {row.is_paid && row.payment_status ? (
            <Chip
              tone={
                row.payment_status === 'confirmed'
                  ? 'success'
                  : row.payment_status === 'pending'
                    ? 'waiting'
                    : 'active'
              }
            >
              {row.payment_status === 'pending'
                ? 'Payment due'
                : row.payment_status === 'marked_paid'
                  ? 'Awaiting confirmation'
                  : 'Settled'}
            </Chip>
          ) : null}
        </div>
      </Link>
    </li>
  )
}
