import { JWT_MIN_SECRET_LENGTH } from '../modules/auth/auth.constants.js';

const MIN_SERVICE_KEY_LENGTH = 40;
const BUCKET_NAME_PATTERN = /^[a-z0-9][a-z0-9-]{1,62}$/;
const MIN_SIGNED_URL_TTL_SECONDS = 30;
const MAX_SIGNED_URL_TTL_SECONDS = 3600;

/** Reads the `role` claim of a Supabase JWT without verifying the signature. */
function jwtRole(key: string): string | null {
  const parts = key.split('.');
  if (parts.length !== 3) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(parts[1], 'base64url').toString('utf8'),
    ) as { role?: unknown };
    return typeof payload.role === 'string' ? payload.role : null;
  } catch {
    return null;
  }
}

/**
 * Fails fast at startup when a required secret is missing or too weak.
 * Without this, the app could run with an unset or guessable JWT secret, or
 * with a storage key that must never reach the browser.
 */
export function validateEnv(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const jwtSecret = config.JWT_SECRET;

  if (typeof jwtSecret !== 'string' || jwtSecret.length === 0) {
    throw new Error(
      'JWT_SECRET wajib diisi di environment (buat nilai acak minimal 32 karakter).',
    );
  }

  if (jwtSecret.length < JWT_MIN_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET minimal ${JWT_MIN_SECRET_LENGTH} karakter.`);
  }

  const supabaseUrl = config.SUPABASE_URL;

  if (typeof supabaseUrl !== 'string' || supabaseUrl.trim().length === 0) {
    throw new Error('SUPABASE_URL wajib diisi di environment backend.');
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(supabaseUrl.trim());
  } catch {
    throw new Error('SUPABASE_URL harus berupa URL yang valid.');
  }

  if (parsedUrl.protocol !== 'https:') {
    throw new Error('SUPABASE_URL wajib memakai protokol HTTPS.');
  }

  const serviceKey = config.SUPABASE_SERVICE_ROLE_KEY;

  if (
    typeof serviceKey !== 'string' ||
    serviceKey.trim().length < MIN_SERVICE_KEY_LENGTH
  ) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY wajib diisi di environment backend (jangan pernah ditaruh di frontend).',
    );
  }

  const trimmedKey = serviceKey.trim();
  const keyRole = jwtRole(trimmedKey);
  const isSecretKey = trimmedKey.startsWith('sb_secret_');

  if (!isSecretKey && keyRole !== 'service_role') {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY harus service_role key, bukan anon key.',
    );
  }

  const bucket = config.SUPABASE_STORAGE_BUCKET;

  if (typeof bucket !== 'string' || !BUCKET_NAME_PATTERN.test(bucket.trim())) {
    throw new Error(
      'SUPABASE_STORAGE_BUCKET wajib diisi (huruf kecil, angka, atau tanda hubung).',
    );
  }

  const ttl = config.STORAGE_SIGNED_URL_TTL_SECONDS;

  if (ttl !== undefined && ttl !== '') {
    const seconds = Number(ttl);

    if (
      !Number.isInteger(seconds) ||
      seconds < MIN_SIGNED_URL_TTL_SECONDS ||
      seconds > MAX_SIGNED_URL_TTL_SECONDS
    ) {
      throw new Error(
        `STORAGE_SIGNED_URL_TTL_SECONDS harus bilangan bulat ${MIN_SIGNED_URL_TTL_SECONDS}-${MAX_SIGNED_URL_TTL_SECONDS}.`,
      );
    }
  }

  return config;
}
