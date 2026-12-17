import { useCallback, useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CloudArrowUpIcon,
  DownloadSimpleIcon,
  EyeIcon,
  EyeSlashIcon,
  PaperPlaneTiltIcon,
  TrashSimpleIcon,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Textarea } from '../../components/ui/Textarea'
import { toast } from '../../components/ui/Toast'
import { DetailSkeleton } from '../../components/ui/PageSkeletons'
import {
  SubmissionFilePreview,
  fileTypeIcon,
  fileTypeLabel,
  formatBytes,
} from '../../components/files/SubmissionFilePreview'
import { ApiError, api, apiUpload } from '../../lib/api'
import { USE_DUMMY_DATA } from '../../lib/config'
import { formatSubmittedAt } from '../../lib/dates'
import {
  mimeForLocalFile,
  previewUrlForFile,
  revokePreviewUrl,
  validateSubmissionFile,
  MAX_UPLOAD_BYTES,
} from '../../lib/localFiles'
import { getDummyProject } from '../../data/dummy'
import {
  SUBMISSION_FILE_ACCEPT,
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
  return err.status === 403 && err.message === 'Insufficient role'
}

function FileCard({
  name,
  mimeType,
  size,
  url,
  tone,
  onRemove,
}: {
  name: string
  mimeType: string | null
  size: number | null
  url: string | null
  tone: 'success' | 'waiting'
  onRemove: () => void
}) {
  const [preview, setPreview] = useState(false)
  const canPreview =
    url &&
    (mimeType?.startsWith('image/') || mimeType === 'application/pdf')

  return (
    <li className="rounded-lg border border-line bg-surface">
      <div className="flex items-center gap-3 p-3">
        <div className="shrink-0">{fileTypeIcon(mimeType)}</div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{name}</p>
          <p className="text-xs text-ink-muted">
            {fileTypeLabel(mimeType)}
            {size ? ` · ${formatBytes(size)}` : ''}
          </p>
        </div>
        <Chip tone={tone} className="shrink-0">
          Ready
        </Chip>
        <button
          type="button"
          className="shrink-0 rounded p-1.5 text-ink-muted hover:bg-danger/10 hover:text-danger"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
        >
          <TrashSimpleIcon className="h-4 w-4" />
        </button>
      </div>

      {(canPreview || (url != null)) ? (
        <div className="flex items-center gap-3 border-t border-line px-3 py-2">
          {canPreview ? (
            <button
              type="button"
              className="flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand/80"
              onClick={() => setPreview((v) => !v)}
            >
              {preview ? (
                <EyeSlashIcon className="h-3.5 w-3.5" />
              ) : (
                <EyeIcon className="h-3.5 w-3.5" />
              )}
              {preview ? 'Hide' : 'Preview'}
            </button>
          ) : null}
          {url ? (
            <a
              href={url}
              download={name}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-xs font-semibold text-teal hover:text-teal/80"
            >
              <DownloadSimpleIcon className="h-3.5 w-3.5" />
              Download
            </a>
          ) : null}
        </div>
      ) : null}

      {preview && canPreview && url ? (
        <div className="overflow-hidden border-t border-line">
          {mimeType?.startsWith('image/') ? (
            <img
              src={url}
              alt={name}
              className="max-h-96 w-full object-contain bg-ground"
            />
          ) : (
            <iframe
              title={name}
              src={url}
              className="h-96 w-full bg-ground"
            />
          )}
        </div>
      ) : null}
    </li>
  )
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
  const [dragOver, setDragOver] = useState(false)
  const hydratedKey = useRef<string | null>(null)
  const pendingFilesRef = useRef<PendingFile[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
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

  const addFiles = useCallback(
    (fileList: FileList | File[]) => {
      if (!participation) return
      const incoming = Array.from(fileList)
      const next: PendingFile[] = []
      for (const file of incoming) {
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
    },
    [participation],
  )

  function onFileChange(fileList: FileList | null) {
    if (!fileList?.length) return
    addFiles(fileList)
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault()
    setDragOver(true)
  }

  function onDragLeave(e: DragEvent) {
    e.preventDefault()
    setDragOver(false)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files)
    }
  }

  function removePending(id: string) {
    setPendingFiles((prev) => {
      const target = prev.find((f) => f.id === id)
      revokePreviewUrl(target?.url)
      return prev.filter((f) => f.id !== id)
    })
  }

  const totalFiles = files.length + pendingFiles.length
  const totalSize = [
    ...files.map((f) => f.size ?? 0),
    ...pendingFiles.map((f) => f.size),
  ].reduce((a, b) => a + b, 0)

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
        description="Share your completed work with the company for review."
        actions={
          <Button variant="tertiary" to={`/student/projects/${projectId}`}>
            ← Back to project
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
        <div className="mt-8 max-w-2xl space-y-4 animate-page-in">
          <Alert variant="success" title="Submission received">
            <p className="break-words">
              The company has 5 business days to leave a rating (5–10) and
              sandwich review. You will see it when it is ready.
            </p>
            {formatSubmittedAt(lastSubmittedAt) ? (
              <p className="mt-2 break-words font-medium text-ink">
                {formatSubmittedAt(lastSubmittedAt)}
              </p>
            ) : null}
          </Alert>
          {text.trim() ? (
            <section className="rounded-lg border border-line bg-surface p-5 space-y-2">
              <h2 className="text-sm font-semibold text-ink">
                What you completed
              </h2>
              <p className="whitespace-pre-wrap break-words text-sm text-ink">
                {text.trim()}
              </p>
            </section>
          ) : null}
          {link.trim() ? (
            <section className="rounded-lg border border-line bg-surface p-5">
              <h2 className="text-sm font-semibold text-ink mb-1">
                Project link
              </h2>
              <a
                href={link.trim()}
                target="_blank"
                rel="noreferrer"
                className="break-all text-sm font-semibold text-brand hover:underline"
              >
                {link.trim()}
              </a>
            </section>
          ) : null}
          {files.length > 0 ? (
            <section className="rounded-lg border border-line bg-surface p-5 space-y-3">
              <h2 className="text-sm font-semibold text-ink">Attached files</h2>
              {files.map((f) => (
                <SubmissionFilePreview key={f.key} file={f} defaultOpen />
              ))}
            </section>
          ) : null}
        </div>
      ) : participation ? (
        <form
          className="mt-8 w-full max-w-2xl animate-page-in space-y-6"
          onSubmit={onSubmit}
        >
          {/* Project context */}
          {(participation.title || participation.company_name) ? (
            <div className="rounded-lg border border-line bg-surface px-5 py-4">
              <p className="text-sm text-ink-muted">Submitting for</p>
              <p className="mt-0.5 font-semibold text-ink">
                {participation.title ?? 'Project'}
                {participation.company_name ? (
                  <span className="font-normal text-ink-muted">
                    {' '}· {participation.company_name}
                  </span>
                ) : null}
              </p>
            </div>
          ) : null}

          {existingSubmission ? (
            <Alert variant="info" title="Previous submission loaded">
              <p className="break-words">
                Your earlier submission has been loaded. You can update and
                resubmit.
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

          {/* Work description */}
          <section className="space-y-1">
            <Textarea
              label="Work description"
              name="text"
              rows={5}
              required
              value={text}
              error={textError}
              placeholder="Describe what you completed, the tools you used and any important details for the reviewer..."
              onChange={(e) => {
                setText(e.target.value)
                if (textError) setTextError(undefined)
              }}
            />
          </section>

          {/* Project link */}
          <section className="space-y-1">
            <Input
              label="Project link"
              name="link"
              type="url"
              placeholder="https://your-project-link.com"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              helperText="Optional — link to your project, portfolio or repository."
            />
          </section>

          {/* Attachments */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <label className="text-sm font-semibold text-ink">
                Attachments{' '}
                <span className="font-normal text-ink-muted">(Optional)</span>
              </label>
            </div>

            {/* Drop zone */}
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center gap-3 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors ${
                dragOver
                  ? 'border-brand bg-brand/5'
                  : 'border-line hover:border-ink-subtle'
              }`}
            >
              <CloudArrowUpIcon
                className={`h-10 w-10 ${dragOver ? 'text-brand' : 'text-ink-muted'}`}
                weight="duotone"
              />
              <div>
                <p className="font-semibold text-ink">Upload your files</p>
                <p className="mt-0.5 text-sm text-ink-muted">
                  Drag and drop files here, or browse
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation()
                  fileInputRef.current?.click()
                }}
              >
                Browse files
              </Button>
              <p className="text-xs text-ink-muted">
                PDF, PNG, JPG, WebP or TXT · Maximum {formatBytes(MAX_UPLOAD_BYTES)} per file
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept={SUBMISSION_FILE_ACCEPT}
              multiple
              disabled={uploading || saving}
              className="sr-only"
              onChange={(e) => {
                onFileChange(e.target.files)
                e.target.value = ''
              }}
            />

            {/* File list */}
            {totalFiles > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink">
                    Attached files
                  </h3>
                  <span className="text-xs text-ink-muted">
                    {totalFiles} {totalFiles === 1 ? 'file' : 'files'}
                  </span>
                </div>

                <ul className="space-y-2">
                  {files.map((f) => (
                    <FileCard
                      key={f.key}
                      name={f.name}
                      mimeType={f.mimeType ?? null}
                      size={f.size ?? null}
                      url={f.url ?? null}
                      tone="success"
                      onRemove={() =>
                        setFiles((prev) =>
                          prev.filter((x) => x.key !== f.key),
                        )
                      }
                    />
                  ))}

                  {pendingFiles.map((f) => (
                    <FileCard
                      key={f.id}
                      name={f.name}
                      mimeType={f.mimeType}
                      size={f.size}
                      url={null}
                      tone="waiting"
                      onRemove={() => removePending(f.id)}
                    />
                  ))}
                </ul>

                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>
                    {totalFiles} {totalFiles === 1 ? 'attachment' : 'attachments'} ready
                  </span>
                  <span>
                    {formatBytes(totalSize)} / {formatBytes(MAX_UPLOAD_BYTES)} each
                  </span>
                </div>
              </div>
            ) : null}
          </section>

          {/* Submit */}
          <div className="space-y-2 border-t border-line pt-6">
            <Button
              type="submit"
              className="w-full"
              disabled={saving || uploading}
            >
              <PaperPlaneTiltIcon className="mr-2 h-5 w-5" weight="fill" />
              {uploading
                ? 'Uploading files…'
                : saving
                  ? 'Submitting…'
                  : 'Submit to company'}
            </Button>
            <p className="text-center text-xs text-ink-muted">
              You can review your submission before sending.
            </p>
          </div>
        </form>
      ) : null}
    </AppShell>
  )
}
