import { type AuthenticatedUser } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { GetExpensesQueryDto } from './dto/get-expenses-query.dto.js';
import { RejectExpenseDto } from './dto/reject-expense.dto.js';
import { ExpensesService } from './expenses.service.js';
export declare class ExpensesController {
    private readonly expensesService;
    constructor(expensesService: ExpensesService);
    create(dto: CreateExpenseDto, user: AuthenticatedUser): Promise<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: import("../../generated/prisma/enums.js").ProjectStatus;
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
        status: import("../../generated/prisma/enums.js").ExpenseStatus;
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
    findAll(query: GetExpensesQueryDto, user: AuthenticatedUser): Promise<({
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: import("../../generated/prisma/enums.js").ProjectStatus;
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
        status: import("../../generated/prisma/enums.js").ExpenseStatus;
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
    approve(id: string, user: AuthenticatedUser): Promise<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: import("../../generated/prisma/enums.js").ProjectStatus;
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
        status: import("../../generated/prisma/enums.js").ExpenseStatus;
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
    reject(id: string, dto: RejectExpenseDto, user: AuthenticatedUser): Promise<{
        project: {
            id: string;
            client: {
                id: string;
                companyName: string;
            };
            status: import("../../generated/prisma/enums.js").ProjectStatus;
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
        status: import("../../generated/prisma/enums.js").ExpenseStatus;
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
}
