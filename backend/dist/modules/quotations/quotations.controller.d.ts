import { type AuthenticatedUser } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreateQuotationDto } from './dto/create-quotation.dto.js';
import { GetQuotationsQueryDto } from './dto/get-quotations-query.dto.js';
import { UpdateQuotationStatusDto } from './dto/update-quotation-status.dto.js';
import { QuotationsService } from './quotations.service.js';
export declare class QuotationsController {
    private readonly quotationsService;
    constructor(quotationsService: QuotationsService);
    findAll(query: GetQuotationsQueryDto, user: AuthenticatedUser): Promise<({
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
            role: Role;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").QuotationStatus;
        clientId: string;
        quotationCode: string;
        salesId: string;
        title: string;
        scopeOfWork: string;
        totalAmount: import("@prisma/client-runtime-utils").Decimal;
        validUntil: Date | null;
    } & {
        totalAmount: number;
    })[] | {
        data: ({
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
                role: Role;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("../../generated/prisma/enums.js").QuotationStatus;
            clientId: string;
            quotationCode: string;
            salesId: string;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
            validUntil: Date | null;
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
    findOne(id: string, user: AuthenticatedUser): Promise<{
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
            role: Role;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").QuotationStatus;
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
    create(dto: CreateQuotationDto, user: AuthenticatedUser): Promise<{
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
            role: Role;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").QuotationStatus;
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
    updateStatus(id: string, dto: UpdateQuotationStatusDto, user: AuthenticatedUser): Promise<{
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
            role: Role;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").QuotationStatus;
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
}
