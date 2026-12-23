import { type AuthenticatedUser } from '../../common/index.js';
import { ExpenseStatus, ProjectStatus, Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateExpenseDto } from './dto/create-expense.dto.js';
import type { GetExpensesQueryDto } from './dto/get-expenses-query.dto.js';
import type { RejectExpenseDto } from './dto/reject-expense.dto.js';
export declare class ExpensesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateExpenseDto, currentUser: AuthenticatedUser): Promise<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: ProjectStatus;
            title: string;
            projectCode: string;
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
        projectId: string;
        submittedById: string;
        category: string;
        description: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
        receiptUrl: string | null;
        expenseDate: Date;
    } & {
        amount: number;
    }>;
    findAll(query: GetExpensesQueryDto, currentUser: AuthenticatedUser): Promise<({
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: ProjectStatus;
            title: string;
            projectCode: string;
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
        projectId: string;
        submittedById: string;
        category: string;
        description: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
        receiptUrl: string | null;
        expenseDate: Date;
    } & {
        amount: number;
    })[]>;
    approve(id: string, currentUser: AuthenticatedUser): Promise<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: ProjectStatus;
            title: string;
            projectCode: string;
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
        projectId: string;
        submittedById: string;
        category: string;
        description: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
        receiptUrl: string | null;
        expenseDate: Date;
    } & {
        amount: number;
    }>;
    reject(id: string, dto: RejectExpenseDto, currentUser: AuthenticatedUser): Promise<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: ProjectStatus;
            title: string;
            projectCode: string;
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
        projectId: string;
        submittedById: string;
        category: string;
        description: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
        receiptUrl: string | null;
        expenseDate: Date;
    } & {
        amount: number;
    }>;
    private serializeExpense;
}
