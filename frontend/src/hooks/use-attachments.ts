import { useQuery } from '@tanstack/react-query'
import { fetchSignedAttachmentUrls } from '@/lib/attachments'
import { isStoragePath } from '@/lib/storage-path'

// Signed URLs live 5 minutes by default; refresh a little earlier.
const SIGNED_URL_REFRESH_MS = 4 * 60 * 1000

/**
 * Resolves signed view URLs for the given storage paths. Paths the current user
 * may not read are silently left out by the backend.
 */
export function useSignedAttachmentUrls(
  paths: (string | null | undefined)[],
): Record<string, string> {
  const validPaths = [
    ...new Set(paths.filter((path): path is string => isStoragePath(path))),
  ].sort()

  const query = useQuery({
    queryKey: ['signed-attachments', validPaths],
    queryFn: () => fetchSignedAttachmentUrls(validPaths),
    enabled: validPaths.length > 0,
    staleTime: SIGNED_URL_REFRESH_MS,
    refetchInterval: SIGNED_URL_REFRESH_MS,
    refetchOnWindowFocus: false,
    retry: false,
  })

  return query.data ?? {}
}
