import { type AuthenticatedUser } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { ApproveSpkDto } from './dto/approve-spk.dto.js';
import { CreateProjectLogDto } from './dto/create-project-log.dto.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { GetProjectsQueryDto } from './dto/get-projects-query.dto.js';
import { RejectSpkDto } from './dto/reject-spk.dto.js';
import { ResubmitSpkDto } from './dto/resubmit-spk.dto.js';
import { ToggleChecklistItemDto } from './dto/toggle-checklist-item.dto.js';
import { ProjectsService } from './projects.service.js';
export declare class ProjectsController {
    private readonly projectsService;
    constructor(projectsService: ProjectsService);
    create(dto: CreateProjectDto, user: AuthenticatedUser): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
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
            status: import("../../generated/prisma/enums.js").ContractStatus;
            signedDocUrl: string | null;
            contractNumber: string;
        } | null;
        fieldLead: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
        checklistItems: ({
            checkedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
        } & {
            id: string;
            sortOrder: number;
            projectId: string;
            unitTag: string | null;
            label: string;
            isChecked: boolean;
            checkedAt: Date | null;
            checkedById: string | null;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").ProjectStatus;
        clientId: string;
        serviceType: import("../../generated/prisma/enums.js").ServiceType;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        unitSummary: string | null;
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
                amountPaid: import("../../common/index.js").DecimalLike;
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
        checklistSummary: {
            total: number;
            completed: number;
        };
    }>;
    findAll(query: GetProjectsQueryDto, user: AuthenticatedUser): Promise<({
        rejectionReason: string | null;
        checklistSummary: {
            total: number;
            completed: number;
        };
        checklistItems?: {
            isChecked: boolean;
        }[] | undefined;
        id: string;
        projectCode: string;
        clientId: string;
        contractId: string | null;
        fieldLeadId: string | null;
        serviceType: import("../../generated/prisma/enums.js").ServiceType;
        title: string;
        unitSummary: string | null;
        progressPercent: number;
        status: import("../../generated/prisma/enums.js").ProjectStatus;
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
            type: import("../../generated/prisma/enums.js").ClientType;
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
            status: import("../../generated/prisma/enums.js").ContractStatus;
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
        checklistItems: ({
            checkedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
        } & {
            id: string;
            sortOrder: number;
            projectId: string;
            unitTag: string | null;
            label: string;
            isChecked: boolean;
            checkedAt: Date | null;
            checkedById: string | null;
        })[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").ProjectStatus;
        clientId: string;
        serviceType: import("../../generated/prisma/enums.js").ServiceType;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        unitSummary: string | null;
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
                amountPaid: import("../../common/index.js").DecimalLike;
            }[];
            amount: number;
        }[] | undefined;
        expenses?: {
            amount: number;
        }[] | undefined;
        checklistSummary: {
            total: number;
            completed: number;
        };
    })[]>;
    findOne(id: string, user: AuthenticatedUser): Promise<{
        rejectionReason: string | null;
        contract: {
            id: string;
            contractNumber: string;
            status: import("../../generated/prisma/enums.js").ContractStatus;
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
            beforePhotoUrl: string | null;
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
            status: import("../../generated/prisma/enums.js").ExpenseStatus;
            rejectionReason: string | null;
            approvedById: string | null;
            category: string;
            description: string;
            projectId: string;
            submittedById: string;
            receiptUrl: string | null;
            expenseDate: Date;
        }[];
        checklistSummary: {
            total: number;
            completed: number;
        };
        checklistItems?: {
            isChecked: boolean;
        }[] | undefined;
        id: string;
        projectCode: string;
        clientId: string;
        contractId: string | null;
        fieldLeadId: string | null;
        serviceType: import("../../generated/prisma/enums.js").ServiceType;
        title: string;
        unitSummary: string | null;
        progressPercent: number;
        status: import("../../generated/prisma/enums.js").ProjectStatus;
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
            type: import("../../generated/prisma/enums.js").ClientType;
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
            status: import("../../generated/prisma/enums.js").ContractStatus;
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
        checklistItems: ({
            checkedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
        } & {
            id: string;
            sortOrder: number;
            projectId: string;
            unitTag: string | null;
            label: string;
            isChecked: boolean;
            checkedAt: Date | null;
            checkedById: string | null;
        })[];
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
            beforePhotoUrl: string | null;
            photoUrl: string | null;
        })[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").ProjectStatus;
        clientId: string;
        serviceType: import("../../generated/prisma/enums.js").ServiceType;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        unitSummary: string | null;
        contractValue: import("@prisma/client-runtime-utils").Decimal & number;
        progressPercent: number;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
        checklistSummary: {
            total: number;
            completed: number;
        };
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
            type: import("../../generated/prisma/enums.js").ClientType;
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
            status: import("../../generated/prisma/enums.js").ContractStatus;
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
        checklistItems: ({
            checkedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
        } & {
            id: string;
            sortOrder: number;
            projectId: string;
            unitTag: string | null;
            label: string;
            isChecked: boolean;
            checkedAt: Date | null;
            checkedById: string | null;
        })[];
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
            beforePhotoUrl: string | null;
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
            status: import("../../generated/prisma/enums.js").ExpenseStatus;
            rejectionReason: string | null;
            approvedById: string | null;
            category: string;
            description: string;
            projectId: string;
            submittedById: string;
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
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            taxRate: import("@prisma/client-runtime-utils").Decimal;
            taxAmount: import("@prisma/client-runtime-utils").Decimal;
            projectId: string;
            amount: import("@prisma/client-runtime-utils").Decimal;
            invoiceNumber: string;
            termLabel: string | null;
            dueDate: Date;
        })[] & {
            payments?: {
                amountPaid: import("../../common/index.js").DecimalLike;
            }[];
            amount: number;
        }[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").ProjectStatus;
        clientId: string;
        serviceType: import("../../generated/prisma/enums.js").ServiceType;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        unitSummary: string | null;
        contractValue: import("@prisma/client-runtime-utils").Decimal & number;
        estimatedCost: import("@prisma/client-runtime-utils").Decimal & number;
        progressPercent: number;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
        checklistSummary: {
            total: number;
            completed: number;
        };
    }>;
    approveSpk(id: string, dto: ApproveSpkDto, user: AuthenticatedUser): Promise<{
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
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
            status: import("../../generated/prisma/enums.js").ContractStatus;
            signedDocUrl: string | null;
            contractNumber: string;
        } | null;
        fieldLead: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        } | null;
        checklistItems: ({
            checkedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
        } & {
            id: string;
            sortOrder: number;
            projectId: string;
            unitTag: string | null;
            label: string;
            isChecked: boolean;
            checkedAt: Date | null;
            checkedById: string | null;
        })[];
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
            beforePhotoUrl: string | null;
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
            status: import("../../generated/prisma/enums.js").ExpenseStatus;
            rejectionReason: string | null;
            approvedById: string | null;
            category: string;
            description: string;
            projectId: string;
            submittedById: string;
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
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            taxRate: import("@prisma/client-runtime-utils").Decimal;
            taxAmount: import("@prisma/client-runtime-utils").Decimal;
            projectId: string;
            amount: import("@prisma/client-runtime-utils").Decimal;
            invoiceNumber: string;
            termLabel: string | null;
            dueDate: Date;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").ProjectStatus;
        clientId: string;
        serviceType: import("../../generated/prisma/enums.js").ServiceType;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        unitSummary: string | null;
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
                amountPaid: import("../../common/index.js").DecimalLike;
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
        checklistSummary: {
            total: number;
            completed: number;
        };
    }>;
    rejectSpk(id: string, dto: RejectSpkDto, user: AuthenticatedUser): Promise<{
        rejectionReason: string;
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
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
            status: import("../../generated/prisma/enums.js").ContractStatus;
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
        checklistItems: ({
            checkedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
        } & {
            id: string;
            sortOrder: number;
            projectId: string;
            unitTag: string | null;
            label: string;
            isChecked: boolean;
            checkedAt: Date | null;
            checkedById: string | null;
        })[];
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
            beforePhotoUrl: string | null;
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
            status: import("../../generated/prisma/enums.js").ExpenseStatus;
            rejectionReason: string | null;
            approvedById: string | null;
            category: string;
            description: string;
            projectId: string;
            submittedById: string;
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
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            taxRate: import("@prisma/client-runtime-utils").Decimal;
            taxAmount: import("@prisma/client-runtime-utils").Decimal;
            projectId: string;
            amount: import("@prisma/client-runtime-utils").Decimal;
            invoiceNumber: string;
            termLabel: string | null;
            dueDate: Date;
        })[] & {
            payments?: {
                amountPaid: import("../../common/index.js").DecimalLike;
            }[];
            amount: number;
        }[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").ProjectStatus;
        clientId: string;
        serviceType: import("../../generated/prisma/enums.js").ServiceType;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        unitSummary: string | null;
        contractValue: import("@prisma/client-runtime-utils").Decimal & number;
        estimatedCost: import("@prisma/client-runtime-utils").Decimal & number;
        progressPercent: number;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        startDate: Date | null;
        deadline: Date | null;
        checklistSummary: {
            total: number;
            completed: number;
        };
    }>;
    resubmitSpk(id: string, dto: ResubmitSpkDto, user: AuthenticatedUser): Promise<{
        rejectionReason: null;
        client: {
            id: string;
            email: string | null;
            companyName: string;
            contactPerson: string;
            phone: string;
            address: string | null;
            type: import("../../generated/prisma/enums.js").ClientType;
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
            status: import("../../generated/prisma/enums.js").ContractStatus;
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
        checklistItems: ({
            checkedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
        } & {
            id: string;
            sortOrder: number;
            projectId: string;
            unitTag: string | null;
            label: string;
            isChecked: boolean;
            checkedAt: Date | null;
            checkedById: string | null;
        })[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").ProjectStatus;
        clientId: string;
        serviceType: import("../../generated/prisma/enums.js").ServiceType;
        title: string;
        province: string | null;
        city: string | null;
        projectCode: string;
        contractId: string | null;
        fieldLeadId: string | null;
        unitSummary: string | null;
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
                amountPaid: import("../../common/index.js").DecimalLike;
            }[];
            amount: number;
        }[] | undefined;
        expenses?: {
            amount: number;
        }[] | undefined;
        checklistSummary: {
            total: number;
            completed: number;
        };
    }>;
    toggleChecklistItem(id: string, itemId: string, dto: ToggleChecklistItemDto, user: AuthenticatedUser): Promise<{
        item: {
            checkedBy: {
                id: string;
                email: string;
                fullName: string;
                role: Role;
            } | null;
        } & {
            id: string;
            sortOrder: number;
            projectId: string;
            unitTag: string | null;
            label: string;
            isChecked: boolean;
            checkedAt: Date | null;
            checkedById: string | null;
        };
        checklistSummary: {
            total: number;
            completed: number;
        };
        suggestedProgressPercent: number;
    }>;
    createLog(id: string, dto: CreateProjectLogDto, user: AuthenticatedUser): Promise<{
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
        beforePhotoUrl: string | null;
        photoUrl: string | null;
    }>;
}
