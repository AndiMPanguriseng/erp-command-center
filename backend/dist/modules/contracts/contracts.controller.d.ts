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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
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
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
                quantity: import("../../common/index.js").DecimalLike;
                unitPrice: import("../../common/index.js").DecimalLike;
                lineTotal: import("../../common/index.js").DecimalLike;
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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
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
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
                quantity: import("../../common/index.js").DecimalLike;
                unitPrice: import("../../common/index.js").DecimalLike;
                lineTotal: import("../../common/index.js").DecimalLike;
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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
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
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
                quantity: import("../../common/index.js").DecimalLike;
                unitPrice: import("../../common/index.js").DecimalLike;
                lineTotal: import("../../common/index.js").DecimalLike;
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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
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
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
                quantity: import("../../common/index.js").DecimalLike;
                unitPrice: import("../../common/index.js").DecimalLike;
                lineTotal: import("../../common/index.js").DecimalLike;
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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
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
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
                quantity: import("../../common/index.js").DecimalLike;
                unitPrice: import("../../common/index.js").DecimalLike;
                lineTotal: import("../../common/index.js").DecimalLike;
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
            status: import("../../generated/prisma/enums.js").QuotationStatus;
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
        status: import("../../generated/prisma/enums.js").ContractStatus;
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
                quantity: import("../../common/index.js").DecimalLike;
                unitPrice: import("../../common/index.js").DecimalLike;
                lineTotal: import("../../common/index.js").DecimalLike;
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
}
