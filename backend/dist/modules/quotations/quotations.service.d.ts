import { type AuthenticatedUser } from '../../common/index.js';
import { QuotationStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateQuotationDto } from './dto/create-quotation.dto.js';
import type { GetQuotationsQueryDto } from './dto/get-quotations-query.dto.js';
import type { UpdateQuotationStatusDto } from './dto/update-quotation-status.dto.js';
export declare class QuotationsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(query: GetQuotationsQueryDto): Promise<({
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        contract: {
            id: string;
            status: import("../../generated/prisma/enums.js").ContractStatus;
            contractNumber: string;
        } | null;
        sales: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: QuotationStatus;
        clientId: string;
        quotationCode: string;
        salesId: string;
        title: string;
        scopeOfWork: string;
        totalAmount: import("@prisma/client-runtime-utils").Decimal;
        validUntil: Date | null;
    } & {
        totalAmount: number;
    })[]>;
    create(dto: CreateQuotationDto, currentUser: AuthenticatedUser): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        contract: {
            id: string;
            status: import("../../generated/prisma/enums.js").ContractStatus;
            contractNumber: string;
        } | null;
        sales: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: QuotationStatus;
        clientId: string;
        quotationCode: string;
        salesId: string;
        title: string;
        scopeOfWork: string;
        totalAmount: import("@prisma/client-runtime-utils").Decimal;
        validUntil: Date | null;
    } & {
        totalAmount: number;
    }>;
    updateStatus(id: string, dto: UpdateQuotationStatusDto): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        contract: {
            id: string;
            status: import("../../generated/prisma/enums.js").ContractStatus;
            contractNumber: string;
        } | null;
        sales: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: QuotationStatus;
        clientId: string;
        quotationCode: string;
        salesId: string;
        title: string;
        scopeOfWork: string;
        totalAmount: import("@prisma/client-runtime-utils").Decimal;
        validUntil: Date | null;
    } & {
        totalAmount: number;
    }>;
    private serializeQuotation;
    private generateQuotationCode;
}
