import { type AuthenticatedUser } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { ContractsService } from './contracts.service.js';
import { CreateContractFromQuotationDto } from './dto/create-contract-from-quotation.dto.js';
import { GetContractsQueryDto } from './dto/get-contracts-query.dto.js';
import { RejectContractDto } from './dto/reject-contract.dto.js';
import { ResubmitContractDto } from './dto/resubmit-contract.dto.js';
import { UploadSignedContractDto } from './dto/upload-signed-contract.dto.js';
export declare class ContractsController {
    private readonly contractsService;
    constructor(contractsService: ContractsService);
    createFromQuotation(quotationId: string, dto: CreateContractFromQuotationDto, user: AuthenticatedUser): Promise<{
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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        approvedBy: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        clientId: string;
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
    findAll(query: GetContractsQueryDto, user: AuthenticatedUser): Promise<({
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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        approvedBy: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        clientId: string;
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
    approve(id: string, user: AuthenticatedUser): Promise<{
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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        approvedBy: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        clientId: string;
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
    reject(id: string, dto: RejectContractDto, user: AuthenticatedUser): Promise<{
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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        approvedBy: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        clientId: string;
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
    resubmit(id: string, dto: ResubmitContractDto, user: AuthenticatedUser): Promise<{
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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        approvedBy: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        clientId: string;
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
    uploadSigned(id: string, dto: UploadSignedContractDto, user: AuthenticatedUser): Promise<{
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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
            sales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        approvedBy: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        clientId: string;
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
}
