import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { ApiError, api } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { getDummyProject } from '../../data/dummy'

type Participation = {
  id: string
  project_id: string
  status: string
  title?: string
  company_name?: string
}

export function SubmissionPage() {
  const { projectId } = useParams()
  const location = useLocation()
  const stateParticipationId = (
    location.state as { participationId?: string } | null
  )?.participationId

  const [participation, setParticipation] = useState<Participation | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)

  const load = useCallback(async () => {
    if (!projectId) return
    setLoading(true)
    if (USE_DUMMY_DATA) {
      const d = getDummyProject(projectId)
      setParticipation({
        id: stateParticipationId ?? 'demo',
        project_id: projectId,
        status: 'in_progress',
        title: d.title,
        company_name: d.company,
      })
      setLoading(false)
      return
    }
    try {
      const res = await api<{ participations: Participation[] }>(
        '/me/participations',
      )
      const part =
        res.participations.find((p) => p.project_id === projectId) ?? null
      if (!part) {
        setError('Start this project before submitting work.')
        setParticipation(null)
      } else {
        setParticipation(part)
        setError(null)
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not load your participation.',
      )
    } finally {
      setLoading(false)
    }
  }, [projectId, stateParticipationId])

  useEffect(() => {
    void load()
  }, [load])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!participation) return
    const fd = new FormData(e.currentTarget)
    const text = String(fd.get('text') ?? '').trim()
    const link = String(fd.get('link') ?? '').trim()
    setSaving(true)
    try {
      if (USE_DUMMY_DATA) {
        setDone(true)
        toast.success('Submission received (demo).')
        return
      }
      await api(`/participations/${participation.id}/submission`, {
        method: 'POST',
        body: JSON.stringify({
          text: text || undefined,
          link: link || undefined,
          files: [],
        }),
      })
      setDone(true)
      toast.success('Submission sent to the company.')
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not submit work.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="Submit your work"
        description={
          participation
            ? `${participation.title ?? 'Project'} · ${participation.company_name ?? ''}`
            : 'Send text or a link for company review.'
        }
        actions={
          <Button variant="tertiary" to={`/student/projects/${projectId}`}>
            ← Project
          </Button>
        }
      />

      {error ? (
        <Alert variant="danger" title="Cannot submit" className="mt-6">
          {error}{' '}
          {projectId ? (
            <Button variant="tertiary" to={`/student/projects/${projectId}`}>
              Open project
            </Button>
          ) : null}
        </Alert>
      ) : null}

      {loading ? (
        <p className="mt-8 text-ink-muted">Loading…</p>
      ) : done ? (
        <Alert variant="success" title="Submission received" className="mt-8 max-w-lg">
          The company has 5 business days to leave a rating (5–10) and sandwich
          review. You will see it when it is ready.
        </Alert>
      ) : participation ? (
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
          <Button type="submit" disabled={saving}>
            {saving ? 'Submitting…' : 'Submit to company'}
          </Button>
        </form>
      ) : null}
    </AppShell>
  )
}
