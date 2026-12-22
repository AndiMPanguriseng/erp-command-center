import { type AuthenticatedUser } from '../../common/index.js';
import { CreateDownloadUrlsDto } from './dto/create-download-urls.dto.js';
import { CreateUploadTicketDto } from './dto/create-upload-ticket.dto.js';
import { StorageService } from './storage.service.js';
export declare class StorageController {
    private readonly storageService;
    constructor(storageService: StorageService);
    createUploadTicket(dto: CreateUploadTicketDto, user: AuthenticatedUser): Promise<{
        path: string;
        uploadUrl: string;
    }>;
    createDownloadUrls(dto: CreateDownloadUrlsDto, user: AuthenticatedUser): Promise<{
        path: string;
        url: string;
    }[]>;
}
