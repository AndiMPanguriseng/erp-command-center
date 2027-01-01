import { api, getApiErrorMessage } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'

export const MAX_UPLOAD_SIZE = 10 * 1024 * 1024

export type UploadFolder = 'contracts' | 'progress' | 'receipts'

// Only these types may be uploaded per folder. The backend repeats this check.
const ALLOWED_UPLOADS: Record<
  UploadFolder,
  { mimeTypes: string[]; extensions: string[] }
> = {
  contracts: {
    mimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
    extensions: ['pdf', 'jpg', 'jpeg', 'png'],
  },
  progress: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    extensions: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
  },
  receipts: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    extensions: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
  },
}

function getExtension(file: File): string {
  return file.name.split('.').pop()?.toLowerCase() ?? ''
}

function assertAllowedFile(folder: UploadFolder, file: File): string {
  const rules = ALLOWED_UPLOADS[folder]
  const extension = getExtension(file)

  if (!extension || !rules.extensions.includes(extension)) {
    throw new Error(
      `Tipe file tidak diizinkan. Gunakan: ${rules.extensions.join(', ')}.`,
    )
  }

  if (!rules.mimeTypes.includes(file.type)) {
    throw new Error('Tipe konten file tidak sesuai dengan ekstensinya.')
  }

  return extension
}

/**
 * Uploads through a short-lived signed upload URL from the backend and returns
 * the stored object path. No storage key is shipped to the browser.
 */
export async function uploadToBucket(
  folder: UploadFolder,
  file: File,
): Promise<string> {
  if (file.size > MAX_UPLOAD_SIZE) {
    throw new Error('Ukuran file maksimal 10 MB.')
  }

  assertAllowedFile(folder, file)

  let ticket: { path: string; uploadUrl: string }
  try {
    const response = await api.post<
      ApiResponse<{ path: string; uploadUrl: string }>
    >('/storage/upload-ticket', {
      folder,
      fileName: file.name,
      contentType: file.type,
    })
    ticket = response.data.data
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Gagal menyiapkan unggahan.'), {
      cause: error,
    })
  }

  const upload = await fetch(ticket.uploadUrl, {
    method: 'PUT',
    headers: {
      'content-type': file.type,
      'x-upsert': 'false',
    },
    body: file,
  })

  if (!upload.ok) {
    throw new Error('Gagal mengunggah file. Coba lagi.')
  }

  return ticket.path
}
