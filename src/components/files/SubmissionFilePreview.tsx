import { useState } from 'react'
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

export function SubmissionFilePreview({
  file,
  showDownload = true,
  defaultOpen = false,
}: Props) {
  const [open, setOpen] = useState(defaultOpen)
  const mime = inferMimeType(file.mimeType, file.name, file.url)
  const canInline = Boolean(file.url) && (isImageMime(mime) || isPdfMime(mime))

  return (
    <div className="rounded-md border border-line bg-paper px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="min-w-0 break-words text-sm text-ink">{file.name}</span>
        <div className="flex shrink-0 items-center gap-2">
          {canInline ? (
            <button
              type="button"
              className="text-xs font-semibold text-brand hover:underline"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? 'Hide preview' : 'Preview'}
            </button>
          ) : null}
          {showDownload && file.url ? (
            <a
              href={file.url}
              download={file.name}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-teal underline-offset-2 hover:underline"
            >
              Download
            </a>
          ) : null}
        </div>
      </div>
      {open && canInline && file.url ? (
        <div className="mt-3 overflow-hidden rounded-md border border-line bg-surface">
          {isImageMime(mime) ? (
            <img
              src={file.url}
              alt={file.name}
              className="max-h-80 w-full object-contain bg-paper"
            />
          ) : (
            <iframe
              title={file.name}
              src={file.url}
              className="h-80 w-full bg-paper"
            />
          )}
        </div>
      ) : null}
      {!canInline && file.url ? (
        <p className="mt-1 text-xs text-ink-muted">
          This file type opens as a download.
        </p>
      ) : null}
      {!file.url ? (
        <p className="mt-1 text-xs text-ink-muted">File link unavailable.</p>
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
