import { type StorageFolder } from '../../../common/index.js';
export declare class CreateUploadTicketDto {
    folder: StorageFolder;
    fileName: string;
    contentType?: string;
}
