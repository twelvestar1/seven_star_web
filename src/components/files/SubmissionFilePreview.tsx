import { useState } from 'react'
import {
  FilePdfIcon,
  FileTextIcon,
  ImageSquareIcon,
  EyeIcon,
  EyeSlashIcon,
  DownloadSimpleIcon,
} from '@phosphor-icons/react'
import {
  inferMimeType,
  isImageMime,
  isPdfMime,
  type SubmissionFile,
} from '../../lib/submissionFiles'

type Props = {
  file: SubmissionFile
  showDownload?: boolean
  defaultOpen?: boolean
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function fileTypeIcon(mime: string | null) {
  if (mime === 'application/pdf')
    return <FilePdfIcon className="h-9 w-9 text-danger/70" weight="duotone" />
  if (mime?.startsWith('image/'))
    return <ImageSquareIcon className="h-9 w-9 text-brand/70" weight="duotone" />
  return <FileTextIcon className="h-9 w-9 text-ink-muted" weight="duotone" />
}

export function fileTypeLabel(mime: string | null): string {
  if (mime === 'application/pdf') return 'PDF document'
  if (mime === 'image/png') return 'PNG image'
  if (mime === 'image/jpeg') return 'JPEG image'
  if (mime === 'image/webp') return 'WebP image'
  if (mime === 'text/plain') return 'Text file'
  return 'File'
}

export function SubmissionFilePreview({
  file,
  showDownload = true,
  defaultOpen = false,
}: Props) {
  const [open, setOpen] = useState(defaultOpen)
  const mime = inferMimeType(file.mimeType, file.name, file.url)
  const canInline = Boolean(file.url) && (isImageMime(mime) || isPdfMime(mime))

  return (
    <div className="rounded-lg border border-line bg-surface">
      <div className="flex items-center gap-3 p-3">
        <div className="shrink-0">{fileTypeIcon(mime)}</div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{file.name}</p>
          <p className="text-xs text-ink-muted">
            {fileTypeLabel(mime)}
            {file.size ? ` · ${formatBytes(file.size)}` : ''}
          </p>
        </div>
      </div>

      {/* Action bar */}
      {(canInline || (showDownload && file.url)) ? (
        <div className="flex items-center gap-3 border-t border-line px-3 py-2">
          {canInline ? (
            <button
              type="button"
              className="flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand/80"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? (
                <EyeSlashIcon className="h-3.5 w-3.5" />
              ) : (
                <EyeIcon className="h-3.5 w-3.5" />
              )}
              {open ? 'Hide' : 'Preview'}
            </button>
          ) : null}
          {showDownload && file.url ? (
            <a
              href={file.url}
              download={file.name}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-xs font-semibold text-teal hover:text-teal/80"
            >
              <DownloadSimpleIcon className="h-3.5 w-3.5" />
              Download
            </a>
          ) : null}
        </div>
      ) : !file.url ? (
        <div className="border-t border-line px-3 py-2">
          <p className="text-xs text-ink-muted">File link unavailable.</p>
        </div>
      ) : null}

      {/* Inline preview */}
      {open && canInline && file.url ? (
        <div className="overflow-hidden border-t border-line">
          {isImageMime(mime) ? (
            <img
              src={file.url}
              alt={file.name}
              className="max-h-96 w-full object-contain bg-ground"
            />
          ) : (
            <iframe
              title={file.name}
              src={file.url}
              className="h-96 w-full bg-ground"
            />
          )}
        </div>
      ) : null}
    </div>
  )
}

export function SubmissionFileList({
  files,
  showDownload = true,
  defaultOpen = false,
}: {
  files: SubmissionFile[]
  showDownload?: boolean
  defaultOpen?: boolean
}) {
  if (files.length === 0) return null
  return (
    <ul className="space-y-2">
      {files.map((file) => (
        <li key={file.key}>
          <SubmissionFilePreview
            file={file}
            showDownload={showDownload}
            defaultOpen={defaultOpen}
          />
        </li>
      ))}
    </ul>
  )
}
