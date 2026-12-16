/** Keep in sync with backend ALLOWED_UPLOAD_MIME_TYPES in storage.ts */
export const SUBMISSION_FILE_ACCEPT =
  'image/jpeg,image/png,image/webp,application/pdf,text/plain'

export const SUBMISSION_FILE_TYPES_LABEL =
  'JPEG, PNG, WebP, PDF or plain text — max 5MB each.'

export type SubmissionFile = {
  key: string
  url?: string | null
  name: string
  mimeType?: string | null
  size?: number | null
}

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  pdf: 'application/pdf',
  txt: 'text/plain',
}

export function inferMimeType(
  mimeType?: string | null,
  name?: string | null,
  url?: string | null,
): string | null {
  if (mimeType?.trim()) return mimeType.trim()
  const source = name || url || ''
  const ext = source.split('?')[0]?.split('.').pop()?.toLowerCase()
  if (!ext) return null
  return EXT_TO_MIME[ext] ?? null
}

export function isImageMime(mime: string | null): boolean {
  return Boolean(mime?.startsWith('image/'))
}

export function isPdfMime(mime: string | null): boolean {
  return mime === 'application/pdf'
}
