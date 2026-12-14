import { type AuthenticatedUser } from '../../common/index.js';
import { ContractStatus, QuotationStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateContractFromQuotationDto } from './dto/create-contract-from-quotation.dto.js';
import type { GetContractsQueryDto } from './dto/get-contracts-query.dto.js';
import type { RejectContractDto } from './dto/reject-contract.dto.js';
import type { UploadSignedContractDto } from './dto/upload-signed-contract.dto.js';
export declare class ContractsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createFromQuotation(quotationId: string, dto: CreateContractFromQuotationDto): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        quotation: {
            id: string;
            quotationCode: string;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
            status: QuotationStatus;
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: import("../../generated/prisma/enums.js").Role;
            };
        };
        approvedBy: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        clientId: string;
        status: ContractStatus;
        contractNumber: string;
        quotationId: string;
        termsAndCond: string;
        totalValue: import("@prisma/client-runtime-utils").Decimal;
        approvedById: string | null;
        approvedAt: Date | null;
        signedDocUrl: string | null;
        rejectionReason: string | null;
    } & {
        quotation?: {
            totalAmount: number;
        } | undefined;
        totalValue: number;
    }>;
    findAll(query: GetContractsQueryDto): Promise<({
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        quotation: {
            id: string;
            quotationCode: string;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
            status: QuotationStatus;
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: import("../../generated/prisma/enums.js").Role;
            };
        };
        approvedBy: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        clientId: string;
        status: ContractStatus;
        contractNumber: string;
        quotationId: string;
        termsAndCond: string;
        totalValue: import("@prisma/client-runtime-utils").Decimal;
        approvedById: string | null;
        approvedAt: Date | null;
        signedDocUrl: string | null;
        rejectionReason: string | null;
    } & {
        quotation?: {
            totalAmount: number;
        } | undefined;
        totalValue: number;
    })[]>;
    approve(id: string, currentUser: AuthenticatedUser): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        quotation: {
            id: string;
            quotationCode: string;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
            status: QuotationStatus;
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: import("../../generated/prisma/enums.js").Role;
            };
        };
        approvedBy: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        clientId: string;
        status: ContractStatus;
        contractNumber: string;
        quotationId: string;
        termsAndCond: string;
        totalValue: import("@prisma/client-runtime-utils").Decimal;
        approvedById: string | null;
        approvedAt: Date | null;
        signedDocUrl: string | null;
        rejectionReason: string | null;
    } & {
        quotation?: {
            totalAmount: number;
        } | undefined;
        totalValue: number;
    }>;
    reject(id: string, dto: RejectContractDto): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        quotation: {
            id: string;
            quotationCode: string;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
            status: QuotationStatus;
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: import("../../generated/prisma/enums.js").Role;
            };
        };
        approvedBy: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        clientId: string;
        status: ContractStatus;
        contractNumber: string;
        quotationId: string;
        termsAndCond: string;
        totalValue: import("@prisma/client-runtime-utils").Decimal;
        approvedById: string | null;
        approvedAt: Date | null;
        signedDocUrl: string | null;
        rejectionReason: string | null;
    } & {
        quotation?: {
            totalAmount: number;
        } | undefined;
        totalValue: number;
    }>;
    uploadSigned(id: string, dto: UploadSignedContractDto): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
        };
        quotation: {
            id: string;
            quotationCode: string;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
            status: QuotationStatus;
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: import("../../generated/prisma/enums.js").Role;
            };
        };
        approvedBy: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        clientId: string;
        status: ContractStatus;
        contractNumber: string;
        quotationId: string;
        termsAndCond: string;
        totalValue: import("@prisma/client-runtime-utils").Decimal;
        approvedById: string | null;
        approvedAt: Date | null;
        signedDocUrl: string | null;
        rejectionReason: string | null;
    } & {
        quotation?: {
            totalAmount: number;
        } | undefined;
        totalValue: number;
    }>;
    private serializeContract;
    private generateContractNumber;
    private buildDefaultTerms;
}
