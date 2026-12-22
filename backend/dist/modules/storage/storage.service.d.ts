import { ConfigService } from '@nestjs/config';
import type { AuthenticatedUser } from '../../common/index.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateDownloadUrlsDto } from './dto/create-download-urls.dto.js';
import type { CreateUploadTicketDto } from './dto/create-upload-ticket.dto.js';
export declare class StorageService {
    private readonly prisma;
    private readonly logger;
    private readonly baseUrl;
    private readonly serviceKey;
    private readonly bucket;
    private readonly signedUrlTtl;
    constructor(config: ConfigService, prisma: PrismaService);
    createUploadTicket(dto: CreateUploadTicketDto, user: AuthenticatedUser): Promise<{
        path: string;
        uploadUrl: string;
    }>;
    createSignedDownloadUrls(dto: CreateDownloadUrlsDto, user: AuthenticatedUser): Promise<{
        path: string;
        url: string;
    }[]>;
    private filterAccessiblePaths;
    private absoluteUrl;
    private request;
}
