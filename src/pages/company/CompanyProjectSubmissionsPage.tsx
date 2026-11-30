import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { ListSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'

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
  const [rows, setRows] = useState<SubmissionRow[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!projectId) return
    setLoading(true)
    try {
      const res = await api<{ submissions: SubmissionRow[] }>(
        `/company/projects/${projectId}/submissions`,
      )
      setRows(res.submissions)
      setError(null)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not load submissions.',
      )
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    void load()
  }, [load])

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

      {error ? (
        <Alert variant="danger" title="Something went wrong" className="mt-6">
          {error}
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
                description={
                  s.review_id
                    ? `Reviewed · rating ${s.rating}/10`
                    : `Submitted ${new Date(s.submitted_at).toLocaleString()}`
                }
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
