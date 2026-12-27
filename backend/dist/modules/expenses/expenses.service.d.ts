import { type AuthenticatedUser, type DecimalLike } from '../../common/index.js';
import { ExpenseStatus, ProjectStatus, Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateExpenseDto } from './dto/create-expense.dto.js';
import type { GetExpensesQueryDto } from './dto/get-expenses-query.dto.js';
import type { RejectExpenseDto } from './dto/reject-expense.dto.js';
export declare class ExpensesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateExpenseDto, currentUser: AuthenticatedUser): Promise<Omit<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: ProjectStatus;
            title: string;
            projectCode: string;
            estimatedCost: import("@prisma/client-runtime-utils").Decimal;
        };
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
        category: string;
        description: string;
        projectId: string;
        submittedById: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
        receiptUrl: string | null;
        expenseDate: Date;
    }, "project"> & {
        project?: {
            estimatedCost?: DecimalLike;
        } | undefined;
        amount: number;
    }>;
    findAll(query: GetExpensesQueryDto, currentUser: AuthenticatedUser): Promise<(Omit<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: ProjectStatus;
            title: string;
            projectCode: string;
            estimatedCost: import("@prisma/client-runtime-utils").Decimal;
        };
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
        category: string;
        description: string;
        projectId: string;
        submittedById: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
        receiptUrl: string | null;
        expenseDate: Date;
    }, "project"> & {
        project?: {
            estimatedCost?: DecimalLike;
        } | undefined;
        amount: number;
    })[]>;
    approve(id: string, currentUser: AuthenticatedUser): Promise<Omit<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: ProjectStatus;
            title: string;
            projectCode: string;
            estimatedCost: import("@prisma/client-runtime-utils").Decimal;
        };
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
        category: string;
        description: string;
        projectId: string;
        submittedById: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
        receiptUrl: string | null;
        expenseDate: Date;
    }, "project"> & {
        project?: {
            estimatedCost?: DecimalLike;
        } | undefined;
        amount: number;
    }>;
    reject(id: string, dto: RejectExpenseDto, currentUser: AuthenticatedUser): Promise<Omit<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: ProjectStatus;
            title: string;
            projectCode: string;
            estimatedCost: import("@prisma/client-runtime-utils").Decimal;
        };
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
        category: string;
        description: string;
        projectId: string;
        submittedById: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
        receiptUrl: string | null;
        expenseDate: Date;
    }, "project"> & {
        project?: {
            estimatedCost?: DecimalLike;
        } | undefined;
        amount: number;
    }>;
    private serializeExpense;
}
