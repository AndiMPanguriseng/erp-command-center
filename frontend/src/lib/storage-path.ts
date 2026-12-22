/**
 * Attachments are stored as object paths such as `receipts/<uuid>.png`, never
 * as full URLs. A path cannot point to another origin, so nothing from API data
 * can be rendered as an external link or image source directly.
 */
const STORAGE_PATH_PATTERN =
  /^(?:contracts|progress|receipts)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:pdf|jpe?g|png|webp)$/i

export function isStoragePath(path: string | null | undefined): path is string {
  return typeof path === 'string' && STORAGE_PATH_PATTERN.test(path)
}
