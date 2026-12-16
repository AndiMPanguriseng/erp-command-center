import { InvoiceStatus } from '../../../generated/prisma/enums.js';
export declare class GetInvoicesQueryDto {
    status?: InvoiceStatus;
    projectId?: string;
}
