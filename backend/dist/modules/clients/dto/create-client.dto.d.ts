import { ClientType } from '../../../generated/prisma/enums.js';
export declare class CreateClientDto {
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string;
    address?: string;
    type?: ClientType;
    assignedSalesId?: string;
}
