import { type ValidationOptions } from 'class-validator';
export declare const STORAGE_FOLDERS: {
    readonly contracts: readonly ["pdf", "jpg", "jpeg", "png"];
    readonly progress: readonly ["jpg", "jpeg", "png", "webp", "pdf"];
    readonly receipts: readonly ["jpg", "jpeg", "png", "webp", "pdf"];
};
export type StorageFolder = keyof typeof STORAGE_FOLDERS;
export declare const STORAGE_MIME_BY_EXTENSION: Record<string, string[]>;
export declare const MAX_STORAGE_PATH_LENGTH = 200;
export declare function isValidStoragePath(value: unknown): value is string;
export declare function storageFolderOf(path: string): StorageFolder;
export declare function isExtensionAllowed(folder: StorageFolder, extension: string): boolean;
interface IsStoragePathOptions extends ValidationOptions {
    folder?: StorageFolder;
}
export declare function IsStoragePath(options?: IsStoragePathOptions): (object: object, propertyName: string) => void;
export {};
