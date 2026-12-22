import { registerDecorator, type ValidationOptions } from 'class-validator';

/** Folders and allowed file extensions inside the private storage bucket. */
export const STORAGE_FOLDERS = {
  contracts: ['pdf', 'jpg', 'jpeg', 'png'],
  progress: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
  receipts: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
} as const;

export type StorageFolder = keyof typeof STORAGE_FOLDERS;

export const STORAGE_MIME_BY_EXTENSION: Record<string, string[]> = {
  pdf: ['application/pdf'],
  jpg: ['image/jpeg'],
  jpeg: ['image/jpeg'],
  png: ['image/png'],
  webp: ['image/webp'],
};

export const MAX_STORAGE_PATH_LENGTH = 200;

/**
 * A stored attachment is an object path such as
 * `receipts/3f1c...e2.png`. No scheme, host or `..` is allowed, so a stored
 * value can never point to another origin.
 */
const STORAGE_PATH_PATTERN =
  /^(?:contracts|progress|receipts)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:pdf|jpe?g|png|webp)$/i;

export function isValidStoragePath(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_STORAGE_PATH_LENGTH &&
    STORAGE_PATH_PATTERN.test(value)
  );
}

export function storageFolderOf(path: string): StorageFolder {
  return path.split('/')[0] as StorageFolder;
}

export function isExtensionAllowed(
  folder: StorageFolder,
  extension: string,
): boolean {
  return (STORAGE_FOLDERS[folder] as readonly string[]).includes(extension);
}

interface IsStoragePathOptions extends ValidationOptions {
  /** When set, the path must live in this folder. */
  folder?: StorageFolder;
}

/**
 * Accepts only an object path produced by the backend upload ticket.
 */
export function IsStoragePath(options?: IsStoragePathOptions) {
  const { folder, ...validationOptions } = options ?? {};

  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'isStoragePath',
      target: object.constructor,
      propertyName,
      options: {
        message: `Lampiran harus berupa path objek storage yang valid (maksimal ${MAX_STORAGE_PATH_LENGTH} karakter)`,
        ...validationOptions,
      },
      validator: {
        validate: (value: unknown) => {
          if (!isValidStoragePath(value)) {
            return false;
          }
          return folder === undefined || storageFolderOf(value) === folder;
        },
      },
    });
  };
}
