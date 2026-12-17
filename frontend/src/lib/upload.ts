import {
  getSupabaseClient,
  isSupabaseConfigured,
  UPLOAD_BUCKET,
} from '@/lib/supabase'

export const MAX_UPLOAD_SIZE = 10 * 1024 * 1024

function buildStoragePath(folder: string, file: File): string {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? 'bin'
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return `${folder}/${unique}.${extension}`
}

export async function uploadToBucket(
  folder: 'contracts' | 'progress' | 'receipts',
  file: File,
): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di frontend/.env.',
    )
  }

  if (file.size > MAX_UPLOAD_SIZE) {
    throw new Error('Ukuran file maksimal 10 MB.')
  }

  const client = getSupabaseClient()
  const path = buildStoragePath(folder, file)

  const { error } = await client.storage
    .from(UPLOAD_BUCKET)
    .upload(path, file, { cacheControl: '3600', upsert: false })

  if (error) {
    throw new Error(`Gagal mengunggah file: ${error.message}`)
  }

  const { data } = client.storage.from(UPLOAD_BUCKET).getPublicUrl(path)
  return data.publicUrl
}
