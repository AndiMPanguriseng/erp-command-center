import { registerDecorator } from 'class-validator';
export const STORAGE_FOLDERS = {
    contracts: ['pdf', 'jpg', 'jpeg', 'png'],
    progress: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
    receipts: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
};
export const STORAGE_MIME_BY_EXTENSION = {
    pdf: ['application/pdf'],
    jpg: ['image/jpeg'],
    jpeg: ['image/jpeg'],
    png: ['image/png'],
    webp: ['image/webp'],
};
export const MAX_STORAGE_PATH_LENGTH = 200;
const STORAGE_PATH_PATTERN = /^(?:contracts|progress|receipts)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:pdf|jpe?g|png|webp)$/i;
export function isValidStoragePath(value) {
    return (typeof value === 'string' &&
        value.length > 0 &&
        value.length <= MAX_STORAGE_PATH_LENGTH &&
        STORAGE_PATH_PATTERN.test(value));
}
export function storageFolderOf(path) {
    return path.split('/')[0];
}
export function isExtensionAllowed(folder, extension) {
    return STORAGE_FOLDERS[folder].includes(extension);
}
export function IsStoragePath(options) {
    const { folder, ...validationOptions } = options ?? {};
    return (object, propertyName) => {
        registerDecorator({
            name: 'isStoragePath',
            target: object.constructor,
            propertyName,
            options: {
                message: `Lampiran harus berupa path objek storage yang valid (maksimal ${MAX_STORAGE_PATH_LENGTH} karakter)`,
                ...validationOptions,
            },
            validator: {
                validate: (value) => {
                    if (!isValidStoragePath(value)) {
                        return false;
                    }
                    return folder === undefined || storageFolderOf(value) === folder;
                },
            },
        });
    };
}
