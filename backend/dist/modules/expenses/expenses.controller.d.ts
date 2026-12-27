import { type AuthenticatedUser } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { GetExpensesQueryDto } from './dto/get-expenses-query.dto.js';
import { RejectExpenseDto } from './dto/reject-expense.dto.js';
import { ExpensesService } from './expenses.service.js';
export declare class ExpensesController {
    private readonly expensesService;
    constructor(expensesService: ExpensesService);
    create(dto: CreateExpenseDto, user: AuthenticatedUser): Promise<Omit<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: import("../../generated/prisma/enums.js").ProjectStatus;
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
    }, "project"> & {
        project?: {
            estimatedCost?: import("../../common/index.js").DecimalLike;
        } | undefined;
        amount: number;
    }>;
    findAll(query: GetExpensesQueryDto, user: AuthenticatedUser): Promise<(Omit<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: import("../../generated/prisma/enums.js").ProjectStatus;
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
    }, "project"> & {
        project?: {
            estimatedCost?: import("../../common/index.js").DecimalLike;
        } | undefined;
        amount: number;
    })[]>;
    approve(id: string, user: AuthenticatedUser): Promise<Omit<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: import("../../generated/prisma/enums.js").ProjectStatus;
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
    }, "project"> & {
        project?: {
            estimatedCost?: import("../../common/index.js").DecimalLike;
        } | undefined;
        amount: number;
    }>;
    reject(id: string, dto: RejectExpenseDto, user: AuthenticatedUser): Promise<Omit<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: import("../../generated/prisma/enums.js").ProjectStatus;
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
    }, "project"> & {
        project?: {
            estimatedCost?: import("../../common/index.js").DecimalLike;
        } | undefined;
        amount: number;
    }>;
}
