import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { ListSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'
import { formatSubmittedAt } from '../../lib/dates'

type SubmissionRow = {
  submission_id: string
  text: string | null
  link: string | null
  submitted_at: string
  username: string
  display_name: string
  review_id: string | null
  rating: number | null
  payment_status: string | null
  is_paid: boolean
  compensation_amount: number | null
  currency: string | null
}

export function CompanyProjectSubmissionsPage() {
  const { projectId } = useParams()

  const { data, error, isLoading: loading } = useQuery({
    queryKey: ['company-submissions', projectId],
    queryFn: () =>
      api<{ submissions: SubmissionRow[] }>(
        `/company/projects/${projectId}/submissions`,
      ),
    enabled: Boolean(projectId),
  })

  const rows = data?.submissions ?? []
  const errorMessage = error instanceof ApiError ? error.message : error ? 'Could not load submissions.' : null

  return (
    <AppShell>
      <PageHeader
        title="Project submissions"
        description="Review student work for this project."
        actions={
          <Button variant="tertiary" to="/company/projects">
            ← Projects
          </Button>
        }
      />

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
          description="When students submit work, it will appear here."
        />
      ) : (
        <ul className="mt-8 animate-page-in space-y-3">
          {rows.map((s) => (
            <li key={s.submission_id}>
              <Card
                title={`${s.display_name} (@${s.username})`}
                description={[
                  formatSubmittedAt(s.submitted_at),
                  s.review_id ? `Reviewed · rating ${s.rating}/10` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
                href={`/company/reviews/${s.submission_id}`}
                meta={
                  <div className="flex items-center gap-2">
                    <Chip tone={s.review_id ? 'success' : 'active'}>
                      {s.review_id ? 'Reviewed' : 'Needs review'}
                    </Chip>
                    {s.is_paid && s.payment_status ? (
                      <Chip tone={s.payment_status === 'confirmed' ? 'success' : s.payment_status === 'pending' ? 'waiting' : 'active'}>
                        {s.payment_status === 'pending' ? 'Payment due' : s.payment_status === 'marked_paid' ? 'Awaiting confirmation' : 'Settled'}
                      </Chip>
                    ) : null}
                  </div>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}
