import { QuotationStatus } from '../../../generated/prisma/enums.js';
export declare class GetQuotationsQueryDto {
    status?: QuotationStatus;
    clientId?: string;
    search?: string;
    page?: number;
    limit?: number;
}
