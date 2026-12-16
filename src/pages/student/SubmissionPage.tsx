import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { DetailSkeleton } from '../../components/ui/PageSkeletons'
import { SubmissionFilePreview } from '../../components/files/SubmissionFilePreview'
import { ApiError, api, apiUpload } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { formatSubmittedAt } from '../../lib/dates'
import {
  mimeForLocalFile,
  previewUrlForFile,
  revokePreviewUrl,
  validateSubmissionFile,
} from '../../lib/localFiles'
import { getDummyProject } from '../../data/dummy'
import {
  SUBMISSION_FILE_ACCEPT,
  SUBMISSION_FILE_TYPES_LABEL,
  type SubmissionFile,
} from '../../lib/submissionFiles'

type Participation = {
  id: string
  project_id: string
  status: string
  title?: string
  company_name?: string
  submission_id?: string | null
}

type UploadedFile = SubmissionFile

type PendingFile = {
  id: string
  file: File
  name: string
  mimeType: string | null
  size: number
  url: string
}

type ExistingSubmission = {
  id: string
  text: string | null
  link: string | null
  files: SubmissionFile[]
  submittedAt?: string | null
}

function isMissingSubmissionRoute(err: unknown): boolean {
  if (!(err instanceof ApiError)) return false
  if (err.status === 404 && err.message === 'Route not found') return true
  // Older APIs without GET /participations/:id/submission fall through to the
  // staff router and answer 403 Insufficient role. /me/participations already
  // proved this session is a student, so that response is a missing route.
  return err.status === 403 && err.message === 'Insufficient role'
}

export function SubmissionPage() {
  const { projectId } = useParams()
  const location = useLocation()
  const qc = useQueryClient()
  const stateParticipationId = (
    location.state as { participationId?: string } | null
  )?.participationId

  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([])
  const [text, setText] = useState('')
  const [link, setLink] = useState('')
  const [textError, setTextError] = useState<string | undefined>()
  const [done, setDone] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [lastSubmittedAt, setLastSubmittedAt] = useState<string | null>(null)
  const hydratedKey = useRef<string | null>(null)
  const pendingFilesRef = useRef<PendingFile[]>([])
  pendingFilesRef.current = pendingFiles

  const {
    data: queryData,
    error: queryError,
    isLoading: loading,
    isFetching,
  } = useQuery({
    queryKey: ['submission-participation', projectId],
    queryFn: async () => {
      if (USE_DUMMY_DATA) {
        const d = getDummyProject(projectId!)
        return {
          participation: {
            id: stateParticipationId ?? 'demo',
            project_id: projectId!,
            status: 'in_progress',
            title: d.title,
            company_name: d.company,
          } as Participation,
          submission: null as ExistingSubmission | null,
          previousUnavailable: false,
          notFound: false,
        }
      }
      const res = await api<{ participations: Participation[] }>(
        '/me/participations',
      )
      const part =
        res.participations.find((p) => p.project_id === projectId) ?? null
      if (!part) {
        return {
          participation: null,
          submission: null,
          previousUnavailable: false,
          notFound: true,
        }
      }
      try {
        const existing = await api<{ submission: ExistingSubmission | null }>(
          `/participations/${part.id}/submission`,
        )
        return {
          participation: part,
          submission: existing.submission,
          previousUnavailable: false,
          notFound: false,
        }
      } catch (err) {
        if (!isMissingSubmissionRoute(err)) throw err
        return {
          participation: part,
          submission: null as ExistingSubmission | null,
          previousUnavailable: true,
          notFound: false,
        }
      }
    },
    enabled: Boolean(projectId),
    staleTime: 0,
    refetchOnMount: 'always',
  })

  const participation = queryData?.participation ?? null
  const existingSubmission = queryData?.submission ?? null
  const previousUnavailable = Boolean(queryData?.previousUnavailable)
  const error = queryData?.notFound
    ? 'Start this project before submitting work.'
    : queryError instanceof ApiError
      ? queryError.message
      : queryError
        ? 'Could not load your participation.'
        : null

  useEffect(() => {
    return () => {
      for (const pending of pendingFilesRef.current) {
        revokePreviewUrl(pending.url)
      }
    }
  }, [])

  useEffect(() => {
    if (!queryData) return
    const key = queryData.notFound
      ? 'missing'
      : queryData.previousUnavailable
        ? `unavailable:${queryData.participation?.id ?? 'none'}`
        : (queryData.submission?.id ??
          `empty:${queryData.participation?.id ?? 'none'}`)
    if (hydratedKey.current === key) {
      setHydrated(true)
      return
    }
    hydratedKey.current = key
    if (queryData.submission) {
      setText(queryData.submission.text ?? '')
      setLink(queryData.submission.link ?? '')
      setFiles(
        (queryData.submission.files ?? []).map((f) => ({
          key: f.key,
          name: f.name,
          url: f.url,
          mimeType: f.mimeType,
          size: f.size,
        })),
      )
    }
    setHydrated(true)
  }, [queryData])

  function onFileChange(fileList: FileList | null) {
    if (!participation || !fileList?.length) return
    const next: PendingFile[] = []
    for (const file of Array.from(fileList)) {
      const problem = validateSubmissionFile(file)
      if (problem) {
        toast.error(problem)
        continue
      }
      next.push({
        id: `pending-${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`,
        file,
        name: file.name,
        mimeType: mimeForLocalFile(file),
        size: file.size,
        url: previewUrlForFile(file),
      })
    }
    if (next.length > 0) {
      setPendingFiles((prev) => [...prev, ...next])
    }
  }

  function removePending(id: string) {
    setPendingFiles((prev) => {
      const target = prev.find((f) => f.id === id)
      revokePreviewUrl(target?.url)
      return prev.filter((f) => f.id !== id)
    })
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!participation) return
    const trimmed = text.trim()
    if (!trimmed) {
      setTextError('Describe what you completed.')
      toast.error('Describe what you completed.')
      return
    }
    setTextError(undefined)
    setSaving(true)
    try {
      if (USE_DUMMY_DATA) {
        setFiles((prev) => [
          ...prev,
          ...pendingFiles.map((f) => ({
            key: `demo/${f.name}`,
            name: f.name,
            mimeType: f.mimeType,
            size: f.size,
            url: f.url,
          })),
        ])
        setPendingFiles([])
        setLastSubmittedAt(new Date().toISOString())
        setDone(true)
        toast.success('Submission received (demo).')
        return
      }
      let nextFiles = [...files]
      const remaining: PendingFile[] = [...pendingFiles]
      if (remaining.length > 0) {
        setUploading(true)
        try {
          while (remaining.length > 0) {
            const pending = remaining[0]
            const fd = new FormData()
            fd.append('file', pending.file)
            const res = await apiUpload<{
              key: string
              url: string | null
              name?: string
              mimeType?: string
              size?: number
            }>(`/participations/${participation.id}/submission/files`, fd)
            nextFiles = [
              ...nextFiles,
              {
                key: res.key,
                name: res.name || pending.name,
                url: res.url,
                mimeType: res.mimeType || pending.mimeType,
                size: res.size ?? pending.size,
              },
            ]
            revokePreviewUrl(pending.url)
            remaining.shift()
            setFiles(nextFiles)
            setPendingFiles([...remaining])
          }
        } finally {
          setUploading(false)
        }
      }
      const res = await api<{
        submission: {
          id?: string
          text?: string | null
          link?: string | null
          submitted_at?: string
          submittedAt?: string
        }
      }>(`/participations/${participation.id}/submission`, {
        method: 'POST',
        body: JSON.stringify({
          text: trimmed,
          link: link.trim() || undefined,
          files: nextFiles.map((f) => f.key),
        }),
      })
      const submittedAt =
        res.submission.submittedAt ??
        res.submission.submitted_at ??
        new Date().toISOString()
      qc.setQueryData(['submission-participation', projectId], {
        participation: { ...participation, status: 'submitted' },
        submission: {
          id: res.submission.id ?? existingSubmission?.id ?? participation.id,
          text: res.submission.text ?? trimmed,
          link: res.submission.link ?? (link.trim() || null),
          files: nextFiles,
          submittedAt,
        },
        previousUnavailable: false,
        notFound: false,
      })
      void qc.invalidateQueries({ queryKey: ['project-detail', projectId] })
      void qc.invalidateQueries({ queryKey: ['me-participations'] })
      setLastSubmittedAt(submittedAt)
      setDone(true)
      toast.success('Submission sent to the company.')
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not submit work.',
      )
    } finally {
      setUploading(false)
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
            : 'Send a summary, and optionally a link and files, for company review.'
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

      {loading ||
      (participation && !hydrated && !USE_DUMMY_DATA) ||
      (participation &&
        isFetching &&
        !existingSubmission &&
        !previousUnavailable &&
        (Boolean(participation.submission_id) ||
          ['submitted', 'reviewed', 'completed'].includes(
            participation.status,
          ))) ? (
        <DetailSkeleton />
      ) : done ? (
        <div className="mt-8 max-w-lg space-y-4">
          <Alert variant="success" title="Submission received">
            <p className="break-words">
              The company has 5 business days to leave a rating (5–10) and sandwich
              review. You will see it when it is ready.
            </p>
            {formatSubmittedAt(lastSubmittedAt) ? (
              <p className="mt-2 break-words font-medium text-ink">
                {formatSubmittedAt(lastSubmittedAt)}
              </p>
            ) : null}
          </Alert>
          {text.trim() ? (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-ink">What you completed</h2>
              <p className="whitespace-pre-wrap break-words text-sm text-ink">
                {text.trim()}
              </p>
            </section>
          ) : null}
          {link.trim() ? (
            <p className="break-all text-sm">
              <a
                href={link.trim()}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-brand hover:underline"
              >
                {link.trim()}
              </a>
            </p>
          ) : null}
          {files.length > 0 ? (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-ink">Attached files</h2>
              {files.map((f) => (
                <SubmissionFilePreview key={f.key} file={f} defaultOpen />
              ))}
            </section>
          ) : null}
        </div>
      ) : participation ? (
        <form className="mt-8 w-full max-w-lg animate-page-in space-y-4" onSubmit={onSubmit}>
          <Alert variant="warning" title="Before you submit">
            Poor submission will not be processed in the system.
          </Alert>
          {existingSubmission ? (
            <Alert variant="info" title="Previous submission loaded">
              <p className="break-words">
                You can preview attached files, then update and resubmit.
              </p>
              {formatSubmittedAt(existingSubmission.submittedAt) ? (
                <p className="mt-2 break-words font-medium text-ink">
                  {formatSubmittedAt(existingSubmission.submittedAt)}
                </p>
              ) : null}
            </Alert>
          ) : null}
          {previousUnavailable ? (
            <Alert variant="warning" title="Previous submission unavailable">
              Your earlier text and files could not be loaded. You can still
              describe your work and submit again.
            </Alert>
          ) : null}
          <Textarea
            label="What you completed"
            name="text"
            rows={6}
            required
            value={text}
            error={textError}
            helperText="Describe your work clearly for the reviewer."
            onChange={(e) => {
              setText(e.target.value)
              if (textError) setTextError(undefined)
            }}
          />
          <Input
            label="Link (optional)"
            name="link"
            type="url"
            placeholder="https://"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-ink">
              Files (optional)
            </label>
            <input
              type="file"
              accept={SUBMISSION_FILE_ACCEPT}
              multiple
              disabled={uploading || saving}
              className="block w-full max-w-full text-sm text-ink-muted file:mr-3 file:rounded-md file:border-0 file:bg-accent-subtle file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand"
              onChange={(e) => {
                onFileChange(e.target.files)
                e.target.value = ''
              }}
            />
            <p className="text-xs text-ink-muted">
              Supported types: {SUBMISSION_FILE_TYPES_LABEL} Files upload when
              you submit.
              {uploading ? ' Uploading…' : ''}
            </p>
            {files.length > 0 || pendingFiles.length > 0 ? (
              <ul className="space-y-2">
                {files.map((f) => (
                  <li key={f.key} className="space-y-1">
                    <SubmissionFilePreview file={f} />
                    <button
                      type="button"
                      className="text-xs font-semibold text-danger"
                      onClick={() =>
                        setFiles((prev) => prev.filter((x) => x.key !== f.key))
                      }
                    >
                      Remove
                    </button>
                  </li>
                ))}
                {pendingFiles.map((f) => (
                  <li key={f.id} className="space-y-1">
                    <SubmissionFilePreview
                      file={{
                        key: f.id,
                        name: f.name,
                        url: f.url,
                        mimeType: f.mimeType,
                        size: f.size,
                      }}
                    />
                    <button
                      type="button"
                      className="text-xs font-semibold text-danger"
                      onClick={() => removePending(f.id)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <Button type="submit" className="w-full sm:w-auto" disabled={saving || uploading}>
            {uploading ? 'Uploading…' : saving ? 'Submitting…' : 'Submit to company'}
          </Button>
        </form>
      ) : null}
    </AppShell>
  )
}
