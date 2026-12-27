import { RabItemCategory, ServiceType } from '../../../generated/prisma/enums.js';
export declare class CreateQuotationItemDto {
    category: RabItemCategory;
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
}
export declare class CreateQuotationDto {
    clientId: string;
    serviceType?: ServiceType;
    title: string;
    scopeOfWork: string;
    taxRate?: number;
    items?: CreateQuotationItemDto[];
    totalAmount?: number;
    validUntil?: string;
}
