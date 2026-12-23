import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'

export interface SignedAttachment {
  path: string
  url: string
}

/**
 * Asks the backend for short-lived signed URLs. The backend checks the role and
 * ownership of every path, so the browser never needs a storage key.
 */
export async function fetchSignedAttachmentUrls(
  paths: string[],
): Promise<Record<string, string>> {
  if (paths.length === 0) {
    return {}
  }

  const response = await api.post<ApiResponse<SignedAttachment[]>>(
    '/storage/download-urls',
    { paths },
  )

  const map: Record<string, string> = {}
  for (const item of response.data.data) {
    map[item.path] = item.url
  }
  return map
}

function fileNameFromPath(path: string): string {
  return path.split('/').pop() ?? 'lampiran'
}

export interface AttachmentPreview {
  objectUrl: string
  contentType: string
}

/**
 * Fetches an attachment through a short-lived signed URL into memory, so the
 * token never reaches the address bar or browser history.
 */
export async function loadAttachmentObjectUrl(
  path: string,
): Promise<AttachmentPreview> {
  const urls = await fetchSignedAttachmentUrls([path])
  const url = urls[path]

  if (!url) {
    throw new Error('Lampiran tidak tersedia atau Anda tidak berhak melihatnya.')
  }

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Gagal mengambil lampiran. Coba lagi.')
  }

  const blob = await response.blob()
  return { objectUrl: URL.createObjectURL(blob), contentType: blob.type }
}

/**
 * Downloads an attachment through a short-lived signed URL and saves it from
 * memory. The signed token never reaches the address bar, browser history, or
 * the clipboard, so a copied link cannot leak the file.
 */
export async function openAttachment(path: string): Promise<void> {
  const { objectUrl } = await loadAttachmentObjectUrl(path)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = fileNameFromPath(path)
  link.rel = 'noopener'
  document.body.append(link)
  link.click()
  link.remove()
  // Keep the blob alive briefly so the download can start, then free it.
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
}
