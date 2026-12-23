import { type AuthenticatedUser } from '../../common/index.js';
import { QuotationStatus, Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateQuotationDto } from './dto/create-quotation.dto.js';
import type { GetQuotationsQueryDto } from './dto/get-quotations-query.dto.js';
import type { UpdateQuotationStatusDto } from './dto/update-quotation-status.dto.js';
export declare class QuotationsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(query: GetQuotationsQueryDto, currentUser: AuthenticatedUser): Promise<({
        client: {
            id: string;
            companyName: string;
            contactPerson: string;
            phone: string;
            email: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        sales: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        };
        contract: {
            id: string;
            status: import("../../generated/prisma/enums.js").ContractStatus;
            contractNumber: string;
        } | null;
    } & {
        id: string;
        quotationCode: string;
        clientId: string;
        salesId: string;
        title: string;
        scopeOfWork: string;
        totalAmount: import("@prisma/client-runtime-utils").Decimal;
        status: QuotationStatus;
        validUntil: Date | null;
        createdAt: Date;
        updatedAt: Date;
    } & {
        totalAmount: number;
    })[] | {
        data: ({
            client: {
                id: string;
                companyName: string;
                contactPerson: string;
                phone: string;
                email: string | null;
                type: import("../../generated/prisma/enums.js").ClientType;
            };
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
            contract: {
                id: string;
                status: import("../../generated/prisma/enums.js").ContractStatus;
                contractNumber: string;
            } | null;
        } & {
            id: string;
            quotationCode: string;
            clientId: string;
            salesId: string;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
            status: QuotationStatus;
            validUntil: Date | null;
            createdAt: Date;
            updatedAt: Date;
        } & {
            totalAmount: number;
        })[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOne(id: string, currentUser: AuthenticatedUser): Promise<{
        client: {
            id: string;
            companyName: string;
            contactPerson: string;
            phone: string;
            email: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        sales: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        };
        contract: {
            id: string;
            status: import("../../generated/prisma/enums.js").ContractStatus;
            contractNumber: string;
        } | null;
    } & {
        id: string;
        quotationCode: string;
        clientId: string;
        salesId: string;
        title: string;
        scopeOfWork: string;
        totalAmount: import("@prisma/client-runtime-utils").Decimal;
        status: QuotationStatus;
        validUntil: Date | null;
        createdAt: Date;
        updatedAt: Date;
    } & {
        totalAmount: number;
    }>;
    create(dto: CreateQuotationDto, currentUser: AuthenticatedUser): Promise<{
        client: {
            id: string;
            companyName: string;
            contactPerson: string;
            phone: string;
            email: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        sales: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        };
        contract: {
            id: string;
            status: import("../../generated/prisma/enums.js").ContractStatus;
            contractNumber: string;
        } | null;
    } & {
        id: string;
        quotationCode: string;
        clientId: string;
        salesId: string;
        title: string;
        scopeOfWork: string;
        totalAmount: import("@prisma/client-runtime-utils").Decimal;
        status: QuotationStatus;
        validUntil: Date | null;
        createdAt: Date;
        updatedAt: Date;
    } & {
        totalAmount: number;
    }>;
    updateStatus(id: string, dto: UpdateQuotationStatusDto, currentUser: AuthenticatedUser): Promise<{
        client: {
            id: string;
            companyName: string;
            contactPerson: string;
            phone: string;
            email: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        sales: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        };
        contract: {
            id: string;
            status: import("../../generated/prisma/enums.js").ContractStatus;
            contractNumber: string;
        } | null;
    } & {
        id: string;
        quotationCode: string;
        clientId: string;
        salesId: string;
        title: string;
        scopeOfWork: string;
        totalAmount: import("@prisma/client-runtime-utils").Decimal;
        status: QuotationStatus;
        validUntil: Date | null;
        createdAt: Date;
        updatedAt: Date;
    } & {
        totalAmount: number;
    }>;
    private findPaginatedIds;
    private serializeQuotation;
    private generateQuotationCode;
}
