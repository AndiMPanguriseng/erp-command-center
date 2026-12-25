import { type AuthenticatedUser, type DecimalLike } from '../../common/index.js';
import { ClientType, ContractStatus, ExpenseStatus, ProjectStatus, Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { ApproveSpkDto } from './dto/approve-spk.dto.js';
import type { CreateProjectDto } from './dto/create-project.dto.js';
import type { CreateProjectLogDto } from './dto/create-project-log.dto.js';
import type { GetProjectsQueryDto } from './dto/get-projects-query.dto.js';
import type { RejectSpkDto } from './dto/reject-spk.dto.js';
import type { ResubmitSpkDto } from './dto/resubmit-spk.dto.js';
export declare class ProjectsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateProjectDto, currentUser: AuthenticatedUser): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
            assignedSalesId: string;
            assignedSales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        contract: {
            id: string;
            totalValue: import("@prisma/client-runtime-utils").Decimal;
            status: ContractStatus;
            signedDocUrl: string | null;
            contractNumber: string;
        } | null;
        fieldLead: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: ProjectStatus;
        clientId: string;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        contractValue: import("@prisma/client-runtime-utils").Decimal;
        estimatedCost: import("@prisma/client-runtime-utils").Decimal;
        progressPercent: number;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
    } & {
        invoices?: {
            payments?: {
                amountPaid: DecimalLike;
            }[];
            amount: number;
        }[] | undefined;
        expenses?: {
            amount: number;
        }[] | undefined;
        contract?: {
            totalValue: number;
        } | undefined;
        contractValue: number;
        estimatedCost: number;
    }>;
    findAll(query: GetProjectsQueryDto, currentUser: AuthenticatedUser): Promise<({
        rejectionReason: string | null;
        id: string;
        projectCode: string;
        clientId: string;
        contractId: string | null;
        fieldLeadId: string | null;
        title: string;
        progressPercent: number;
        status: ProjectStatus;
        locationAddress: string | null;
        province: string | null;
        city: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
        createdAt: Date;
        updatedAt: Date;
        client: unknown;
        fieldLead: unknown;
    } | {
        rejectionReason: string | null;
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
            assignedSalesId: string;
            assignedSales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        contract: {
            id: string;
            totalValue: import("@prisma/client-runtime-utils").Decimal;
            status: ContractStatus;
            signedDocUrl: string | null;
            contractNumber: string;
        } & {
            totalValue: number;
        };
        fieldLead: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: ProjectStatus;
        clientId: string;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        contractValue: import("@prisma/client-runtime-utils").Decimal & number;
        estimatedCost: import("@prisma/client-runtime-utils").Decimal & number;
        progressPercent: number;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
        invoices?: {
            payments?: {
                amountPaid: DecimalLike;
            }[];
            amount: number;
        }[] | undefined;
        expenses?: {
            amount: number;
        }[] | undefined;
    })[]>;
    findOne(id: string, currentUser: AuthenticatedUser): Promise<{
        rejectionReason: string | null;
        contract: {
            id: string;
            contractNumber: string;
            status: ContractStatus;
        } | null;
        logs: ({
            fieldStaff: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        } & {
            id: string;
            createdAt: Date;
            progressPercent: number;
            projectId: string;
            fieldStaffId: string;
            notes: string;
            photoUrl: string | null;
        })[];
        expenses: {
            amount: number;
            approvedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
            submittedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: ExpenseStatus;
            rejectionReason: string | null;
            approvedById: string | null;
            projectId: string;
            submittedById: string;
            category: string;
            description: string;
            receiptUrl: string | null;
            expenseDate: Date;
        }[];
        id: string;
        projectCode: string;
        clientId: string;
        contractId: string | null;
        fieldLeadId: string | null;
        title: string;
        progressPercent: number;
        status: ProjectStatus;
        locationAddress: string | null;
        province: string | null;
        city: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
        createdAt: Date;
        updatedAt: Date;
        client: unknown;
        fieldLead: unknown;
    } | {
        expenses: undefined;
        invoices: undefined;
        estimatedCost: import("@prisma/client-runtime-utils").Decimal & number;
        rejectionReason: string | null;
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
            assignedSalesId: string;
            assignedSales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        contract: {
            id: string;
            totalValue: import("@prisma/client-runtime-utils").Decimal;
            status: ContractStatus;
            signedDocUrl: string | null;
            contractNumber: string;
        } & {
            totalValue: number;
        };
        fieldLead: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
        logs: ({
            fieldStaff: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        } & {
            id: string;
            createdAt: Date;
            progressPercent: number;
            projectId: string;
            fieldStaffId: string;
            notes: string;
            photoUrl: string | null;
        })[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: ProjectStatus;
        clientId: string;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        contractValue: import("@prisma/client-runtime-utils").Decimal & number;
        progressPercent: number;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
    } | {
        rejectionReason: string | null;
        realProfit: number;
        totalApprovedExpenses: number;
        totalInvoiced: number;
        totalPaid: number;
        remainingReceivables: number;
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
            assignedSalesId: string;
            assignedSales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        contract: {
            id: string;
            totalValue: import("@prisma/client-runtime-utils").Decimal;
            status: ContractStatus;
            signedDocUrl: string | null;
            contractNumber: string;
        } & {
            totalValue: number;
        };
        fieldLead: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
        logs: ({
            fieldStaff: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        } & {
            id: string;
            createdAt: Date;
            progressPercent: number;
            projectId: string;
            fieldStaffId: string;
            notes: string;
            photoUrl: string | null;
        })[];
        expenses: ({
            approvedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
            submittedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: ExpenseStatus;
            rejectionReason: string | null;
            approvedById: string | null;
            projectId: string;
            submittedById: string;
            category: string;
            description: string;
            amount: import("@prisma/client-runtime-utils").Decimal;
            receiptUrl: string | null;
            expenseDate: Date;
        })[] & {
            amount: number;
        }[];
        invoices: ({
            payments: ({
                verifiedBy: {
                    id: string;
                    email: string;
                    fullName: string;
                    role: Role;
                };
            } & {
                id: string;
                createdAt: Date;
                invoiceId: string;
                amountPaid: import("@prisma/client-runtime-utils").Decimal;
                paymentDate: Date;
                method: string;
                proofUrl: string | null;
                verifiedById: string;
            })[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("../../generated/prisma/enums.js").InvoiceStatus;
            projectId: string;
            amount: import("@prisma/client-runtime-utils").Decimal;
            invoiceNumber: string;
            dueDate: Date;
        })[] & {
            payments?: {
                amountPaid: DecimalLike;
            }[];
            amount: number;
        }[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: ProjectStatus;
        clientId: string;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        contractValue: import("@prisma/client-runtime-utils").Decimal & number;
        estimatedCost: import("@prisma/client-runtime-utils").Decimal & number;
        progressPercent: number;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
    }>;
    approveSpk(id: string, dto: ApproveSpkDto, currentUser: AuthenticatedUser): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
            assignedSalesId: string;
            assignedSales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        contract: {
            id: string;
            totalValue: import("@prisma/client-runtime-utils").Decimal;
            status: ContractStatus;
            signedDocUrl: string | null;
            contractNumber: string;
        } | null;
        fieldLead: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
        logs: ({
            fieldStaff: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        } & {
            id: string;
            createdAt: Date;
            progressPercent: number;
            projectId: string;
            fieldStaffId: string;
            notes: string;
            photoUrl: string | null;
        })[];
        expenses: ({
            approvedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
            submittedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: ExpenseStatus;
            rejectionReason: string | null;
            approvedById: string | null;
            projectId: string;
            submittedById: string;
            category: string;
            description: string;
            amount: import("@prisma/client-runtime-utils").Decimal;
            receiptUrl: string | null;
            expenseDate: Date;
        })[];
        invoices: ({
            payments: ({
                verifiedBy: {
                    id: string;
                    email: string;
                    fullName: string;
                    role: Role;
                };
            } & {
                id: string;
                createdAt: Date;
                invoiceId: string;
                amountPaid: import("@prisma/client-runtime-utils").Decimal;
                paymentDate: Date;
                method: string;
                proofUrl: string | null;
                verifiedById: string;
            })[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("../../generated/prisma/enums.js").InvoiceStatus;
            projectId: string;
            amount: import("@prisma/client-runtime-utils").Decimal;
            invoiceNumber: string;
            dueDate: Date;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: ProjectStatus;
        clientId: string;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        contractValue: import("@prisma/client-runtime-utils").Decimal;
        estimatedCost: import("@prisma/client-runtime-utils").Decimal;
        progressPercent: number;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
    } & {
        invoices?: {
            payments?: {
                amountPaid: DecimalLike;
            }[];
            amount: number;
        }[] | undefined;
        expenses?: {
            amount: number;
        }[] | undefined;
        contract?: {
            totalValue: number;
        } | undefined;
        contractValue: number;
        estimatedCost: number;
    }>;
    rejectSpk(id: string, dto: RejectSpkDto, currentUser: AuthenticatedUser): Promise<{
        rejectionReason: string;
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
            assignedSalesId: string;
            assignedSales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        contract: {
            id: string;
            totalValue: import("@prisma/client-runtime-utils").Decimal;
            status: ContractStatus;
            signedDocUrl: string | null;
            contractNumber: string;
        } & {
            totalValue: number;
        };
        fieldLead: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
        logs: ({
            fieldStaff: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        } & {
            id: string;
            createdAt: Date;
            progressPercent: number;
            projectId: string;
            fieldStaffId: string;
            notes: string;
            photoUrl: string | null;
        })[];
        expenses: ({
            approvedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
            submittedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: ExpenseStatus;
            rejectionReason: string | null;
            approvedById: string | null;
            projectId: string;
            submittedById: string;
            category: string;
            description: string;
            amount: import("@prisma/client-runtime-utils").Decimal;
            receiptUrl: string | null;
            expenseDate: Date;
        })[] & {
            amount: number;
        }[];
        invoices: ({
            payments: ({
                verifiedBy: {
                    id: string;
                    email: string;
                    fullName: string;
                    role: Role;
                };
            } & {
                id: string;
                createdAt: Date;
                invoiceId: string;
                amountPaid: import("@prisma/client-runtime-utils").Decimal;
                paymentDate: Date;
                method: string;
                proofUrl: string | null;
                verifiedById: string;
            })[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("../../generated/prisma/enums.js").InvoiceStatus;
            projectId: string;
            amount: import("@prisma/client-runtime-utils").Decimal;
            invoiceNumber: string;
            dueDate: Date;
        })[] & {
            payments?: {
                amountPaid: DecimalLike;
            }[];
            amount: number;
        }[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: ProjectStatus;
        clientId: string;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        contractValue: import("@prisma/client-runtime-utils").Decimal & number;
        estimatedCost: import("@prisma/client-runtime-utils").Decimal & number;
        progressPercent: number;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
    }>;
    resubmitSpk(id: string, dto: ResubmitSpkDto, currentUser: AuthenticatedUser): Promise<{
        rejectionReason: null;
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: ClientType;
            assignedSalesId: string;
            assignedSales: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            };
        };
        contract: {
            id: string;
            totalValue: import("@prisma/client-runtime-utils").Decimal;
            status: ContractStatus;
            signedDocUrl: string | null;
            contractNumber: string;
        } & {
            totalValue: number;
        };
        fieldLead: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: ProjectStatus;
        clientId: string;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        contractValue: import("@prisma/client-runtime-utils").Decimal & number;
        estimatedCost: import("@prisma/client-runtime-utils").Decimal & number;
        progressPercent: number;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
        invoices?: {
            payments?: {
                amountPaid: DecimalLike;
            }[];
            amount: number;
        }[] | undefined;
        expenses?: {
            amount: number;
        }[] | undefined;
    }>;
    createLog(projectId: string, dto: CreateProjectLogDto, currentUser: AuthenticatedUser): Promise<{
        fieldStaff: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        };
    } & {
        id: string;
        createdAt: Date;
        progressPercent: number;
        projectId: string;
        fieldStaffId: string;
        notes: string;
        photoUrl: string | null;
    }>;
    private serializeProject;
    private serializeFieldStaffProject;
    private generateProjectCode;
    private getSpkRejectionReasonMap;
    private extractRejectionReason;
}
