import { type AuthenticatedUser, type DecimalLike } from '../../common/index.js';
import { ClientType, ContractStatus, QuotationStatus, Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateContractFromQuotationDto } from './dto/create-contract-from-quotation.dto.js';
import type { GetContractsQueryDto } from './dto/get-contracts-query.dto.js';
import type { RejectContractDto } from './dto/reject-contract.dto.js';
import type { ResubmitContractDto } from './dto/resubmit-contract.dto.js';
import type { UploadSignedContractDto } from './dto/upload-signed-contract.dto.js';
export declare class ContractsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createFromQuotation(quotationId: string, dto: CreateContractFromQuotationDto, currentUser: AuthenticatedUser): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
        };
        quotation: {
            id: string;
            status: QuotationStatus;
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            taxRate: import("@prisma/client-runtime-utils").Decimal;
            taxAmount: import("@prisma/client-runtime-utils").Decimal;
            items: {
                id: string;
                quotationId: string;
                category: import("../../generated/prisma/enums.js").RabItemCategory;
                description: string;
                quantity: import("@prisma/client-runtime-utils").Decimal;
                unit: string;
                unitPrice: import("@prisma/client-runtime-utils").Decimal;
                lineTotal: import("@prisma/client-runtime-utils").Decimal;
                sortOrder: number;
            }[];
            quotationCode: string;
            serviceType: import("../../generated/prisma/enums.js").ServiceType;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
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
        termsAndCond: string;
        totalValue: import("@prisma/client-runtime-utils").Decimal;
        status: ContractStatus;
        rejectionReason: string | null;
        signedDocUrl: string | null;
        contractNumber: string;
        approvedAt: Date | null;
        quotationId: string;
        clientId: string;
        approvedById: string | null;
    } & {
        quotation?: {
            items?: {
                quantity: DecimalLike;
                unitPrice: DecimalLike;
                lineTotal: DecimalLike;
            }[];
            totalAmount: number;
            taxAmount?: string | number | {
                toNumber(): number;
            } | undefined;
            taxRate?: string | number | {
                toNumber(): number;
            } | undefined;
            subtotal?: string | number | {
                toNumber(): number;
            } | undefined;
        } | undefined;
        totalValue: number;
    }>;
    findAll(query: GetContractsQueryDto, currentUser: AuthenticatedUser): Promise<({
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
        };
        quotation: {
            id: string;
            status: QuotationStatus;
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            taxRate: import("@prisma/client-runtime-utils").Decimal;
            taxAmount: import("@prisma/client-runtime-utils").Decimal;
            items: {
                id: string;
                quotationId: string;
                category: import("../../generated/prisma/enums.js").RabItemCategory;
                description: string;
                quantity: import("@prisma/client-runtime-utils").Decimal;
                unit: string;
                unitPrice: import("@prisma/client-runtime-utils").Decimal;
                lineTotal: import("@prisma/client-runtime-utils").Decimal;
                sortOrder: number;
            }[];
            quotationCode: string;
            serviceType: import("../../generated/prisma/enums.js").ServiceType;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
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
        termsAndCond: string;
        totalValue: import("@prisma/client-runtime-utils").Decimal;
        status: ContractStatus;
        rejectionReason: string | null;
        signedDocUrl: string | null;
        contractNumber: string;
        approvedAt: Date | null;
        quotationId: string;
        clientId: string;
        approvedById: string | null;
    } & {
        quotation?: {
            items?: {
                quantity: DecimalLike;
                unitPrice: DecimalLike;
                lineTotal: DecimalLike;
            }[];
            totalAmount: number;
            taxAmount?: string | number | {
                toNumber(): number;
            } | undefined;
            taxRate?: string | number | {
                toNumber(): number;
            } | undefined;
            subtotal?: string | number | {
                toNumber(): number;
            } | undefined;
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
            type: ClientType;
        };
        quotation: {
            id: string;
            status: QuotationStatus;
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            taxRate: import("@prisma/client-runtime-utils").Decimal;
            taxAmount: import("@prisma/client-runtime-utils").Decimal;
            items: {
                id: string;
                quotationId: string;
                category: import("../../generated/prisma/enums.js").RabItemCategory;
                description: string;
                quantity: import("@prisma/client-runtime-utils").Decimal;
                unit: string;
                unitPrice: import("@prisma/client-runtime-utils").Decimal;
                lineTotal: import("@prisma/client-runtime-utils").Decimal;
                sortOrder: number;
            }[];
            quotationCode: string;
            serviceType: import("../../generated/prisma/enums.js").ServiceType;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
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
        termsAndCond: string;
        totalValue: import("@prisma/client-runtime-utils").Decimal;
        status: ContractStatus;
        rejectionReason: string | null;
        signedDocUrl: string | null;
        contractNumber: string;
        approvedAt: Date | null;
        quotationId: string;
        clientId: string;
        approvedById: string | null;
    } & {
        quotation?: {
            items?: {
                quantity: DecimalLike;
                unitPrice: DecimalLike;
                lineTotal: DecimalLike;
            }[];
            totalAmount: number;
            taxAmount?: string | number | {
                toNumber(): number;
            } | undefined;
            taxRate?: string | number | {
                toNumber(): number;
            } | undefined;
            subtotal?: string | number | {
                toNumber(): number;
            } | undefined;
        } | undefined;
        totalValue: number;
    }>;
    reject(id: string, dto: RejectContractDto, currentUser: AuthenticatedUser): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
        };
        quotation: {
            id: string;
            status: QuotationStatus;
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            taxRate: import("@prisma/client-runtime-utils").Decimal;
            taxAmount: import("@prisma/client-runtime-utils").Decimal;
            items: {
                id: string;
                quotationId: string;
                category: import("../../generated/prisma/enums.js").RabItemCategory;
                description: string;
                quantity: import("@prisma/client-runtime-utils").Decimal;
                unit: string;
                unitPrice: import("@prisma/client-runtime-utils").Decimal;
                lineTotal: import("@prisma/client-runtime-utils").Decimal;
                sortOrder: number;
            }[];
            quotationCode: string;
            serviceType: import("../../generated/prisma/enums.js").ServiceType;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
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
        termsAndCond: string;
        totalValue: import("@prisma/client-runtime-utils").Decimal;
        status: ContractStatus;
        rejectionReason: string | null;
        signedDocUrl: string | null;
        contractNumber: string;
        approvedAt: Date | null;
        quotationId: string;
        clientId: string;
        approvedById: string | null;
    } & {
        quotation?: {
            items?: {
                quantity: DecimalLike;
                unitPrice: DecimalLike;
                lineTotal: DecimalLike;
            }[];
            totalAmount: number;
            taxAmount?: string | number | {
                toNumber(): number;
            } | undefined;
            taxRate?: string | number | {
                toNumber(): number;
            } | undefined;
            subtotal?: string | number | {
                toNumber(): number;
            } | undefined;
        } | undefined;
        totalValue: number;
    }>;
    resubmit(id: string, dto: ResubmitContractDto, currentUser: AuthenticatedUser): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
        };
        quotation: {
            id: string;
            status: QuotationStatus;
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            taxRate: import("@prisma/client-runtime-utils").Decimal;
            taxAmount: import("@prisma/client-runtime-utils").Decimal;
            items: {
                id: string;
                quotationId: string;
                category: import("../../generated/prisma/enums.js").RabItemCategory;
                description: string;
                quantity: import("@prisma/client-runtime-utils").Decimal;
                unit: string;
                unitPrice: import("@prisma/client-runtime-utils").Decimal;
                lineTotal: import("@prisma/client-runtime-utils").Decimal;
                sortOrder: number;
            }[];
            quotationCode: string;
            serviceType: import("../../generated/prisma/enums.js").ServiceType;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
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
        termsAndCond: string;
        totalValue: import("@prisma/client-runtime-utils").Decimal;
        status: ContractStatus;
        rejectionReason: string | null;
        signedDocUrl: string | null;
        contractNumber: string;
        approvedAt: Date | null;
        quotationId: string;
        clientId: string;
        approvedById: string | null;
    } & {
        quotation?: {
            items?: {
                quantity: DecimalLike;
                unitPrice: DecimalLike;
                lineTotal: DecimalLike;
            }[];
            totalAmount: number;
            taxAmount?: string | number | {
                toNumber(): number;
            } | undefined;
            taxRate?: string | number | {
                toNumber(): number;
            } | undefined;
            subtotal?: string | number | {
                toNumber(): number;
            } | undefined;
        } | undefined;
        totalValue: number;
    }>;
    uploadSigned(id: string, dto: UploadSignedContractDto, currentUser: AuthenticatedUser): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
        };
        quotation: {
            id: string;
            status: QuotationStatus;
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            taxRate: import("@prisma/client-runtime-utils").Decimal;
            taxAmount: import("@prisma/client-runtime-utils").Decimal;
            items: {
                id: string;
                quotationId: string;
                category: import("../../generated/prisma/enums.js").RabItemCategory;
                description: string;
                quantity: import("@prisma/client-runtime-utils").Decimal;
                unit: string;
                unitPrice: import("@prisma/client-runtime-utils").Decimal;
                lineTotal: import("@prisma/client-runtime-utils").Decimal;
                sortOrder: number;
            }[];
            quotationCode: string;
            serviceType: import("../../generated/prisma/enums.js").ServiceType;
            title: string;
            scopeOfWork: string;
            totalAmount: import("@prisma/client-runtime-utils").Decimal;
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
        termsAndCond: string;
        totalValue: import("@prisma/client-runtime-utils").Decimal;
        status: ContractStatus;
        rejectionReason: string | null;
        signedDocUrl: string | null;
        contractNumber: string;
        approvedAt: Date | null;
        quotationId: string;
        clientId: string;
        approvedById: string | null;
    } & {
        quotation?: {
            items?: {
                quantity: DecimalLike;
                unitPrice: DecimalLike;
                lineTotal: DecimalLike;
            }[];
            totalAmount: number;
            taxAmount?: string | number | {
                toNumber(): number;
            } | undefined;
            taxRate?: string | number | {
                toNumber(): number;
            } | undefined;
            subtotal?: string | number | {
                toNumber(): number;
            } | undefined;
        } | undefined;
        totalValue: number;
    }>;
    private serializeContract;
    private generateContractNumber;
    private buildDefaultTerms;
}
