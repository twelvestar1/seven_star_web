import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { DetailSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api, apiUpload } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { getDummyProject } from '../../data/dummy'

type Participation = {
  id: string
  project_id: string
  status: string
  title?: string
  company_name?: string
}

type UploadedFile = {
  key: string
  name: string
  url?: string | null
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
  const [uploading, setUploading] = useState(false)
  const [files, setFiles] = useState<UploadedFile[]>([])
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

  async function onFileChange(fileList: FileList | null) {
    if (!participation || !fileList?.length) return
    setUploading(true)
    try {
      for (const file of Array.from(fileList)) {
        if (USE_DUMMY_DATA) {
          setFiles((prev) => [
            ...prev,
            { key: `demo/${file.name}`, name: file.name },
          ])
          continue
        }
        const fd = new FormData()
        fd.append('file', file)
        const res = await apiUpload<{
          key: string
          url: string | null
          name?: string
        }>(`/participations/${participation.id}/submission/files`, fd)
        setFiles((prev) => [
          ...prev,
          {
            key: res.key,
            name: res.name || file.name,
            url: res.url,
          },
        ])
      }
      toast.success('File uploaded.')
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not upload file.',
      )
    } finally {
      setUploading(false)
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!participation) return
    const fd = new FormData(e.currentTarget)
    const text = String(fd.get('text') ?? '').trim()
    const link = String(fd.get('link') ?? '').trim()
    if (!text && !link && files.length === 0) {
      toast.error('Add a summary, a link, or at least one file.')
      return
    }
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
          files: files.map((f) => f.key),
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
            : 'Send text, a link, and/or files for company review.'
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
        <DetailSkeleton />
      ) : done ? (
        <Alert variant="success" title="Submission received" className="mt-8 max-w-lg">
          The company has 5 business days to leave a rating (5–10) and sandwich
          review. You will see it when it is ready.
        </Alert>
      ) : participation ? (
        <form className="mt-8 max-w-lg animate-page-in space-y-4" onSubmit={onSubmit}>
          <Alert variant="warning" title="Before you submit">
            Poor submission will not be processed in the system.
          </Alert>
          <Textarea
            label="What you completed"
            name="text"
            rows={6}
            helperText="Describe your work clearly for the reviewer (optional if you upload files or a link)."
          />
          <Input
            label="Link (optional)"
            name="link"
            type="url"
            placeholder="https://"
          />
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-ink">
              Files (optional)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf,text/plain"
              multiple
              disabled={uploading || saving}
              className="block w-full text-sm text-ink-muted file:mr-3 file:rounded-md file:border-0 file:bg-accent-subtle file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand"
              onChange={(e) => {
                void onFileChange(e.target.files)
                e.target.value = ''
              }}
            />
            <p className="text-xs text-ink-muted">
              JPEG, PNG, WebP, PDF or text — max 5MB each.
              {uploading ? ' Uploading…' : ''}
            </p>
            {files.length > 0 ? (
              <ul className="space-y-1 text-sm text-ink">
                {files.map((f) => (
                  <li
                    key={f.key}
                    className="flex items-center justify-between gap-2 rounded-md border border-line bg-paper px-3 py-2"
                  >
                    <span className="truncate">{f.name}</span>
                    <button
                      type="button"
                      className="shrink-0 text-xs font-semibold text-danger"
                      onClick={() =>
                        setFiles((prev) => prev.filter((x) => x.key !== f.key))
                      }
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <Button type="submit" disabled={saving || uploading}>
            {saving ? 'Submitting…' : 'Submit to company'}
          </Button>
        </form>
      ) : null}
    </AppShell>
  )
}
