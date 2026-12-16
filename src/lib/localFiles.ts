import { inferMimeType } from './submissionFiles'

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024

export const PROFILE_IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'

const PROFILE_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
])

const SUBMISSION_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'text/plain',
])

export function mimeForLocalFile(file: File): string | null {
  return inferMimeType(file.type, file.name)
}

export function validateProfileImage(file: File): string | null {
  if (file.size > MAX_UPLOAD_BYTES) return 'Image is too large (max 5MB).'
  const mime = mimeForLocalFile(file)
  if (!mime || !PROFILE_IMAGE_MIMES.has(mime)) {
    return 'Use a JPEG, PNG, or WebP image.'
  }
  return null
}

export function validateSubmissionFile(file: File): string | null {
  if (file.size > MAX_UPLOAD_BYTES) return `${file.name} is too large (max 5MB).`
  const mime = mimeForLocalFile(file)
  if (!mime || !SUBMISSION_MIMES.has(mime)) {
    return `${file.name} is not a supported type.`
  }
  return null
}

export function previewUrlForFile(file: File): string {
  return URL.createObjectURL(file)
}

export function revokePreviewUrl(url: string | null | undefined) {
  if (url?.startsWith('blob:')) URL.revokeObjectURL(url)
}
