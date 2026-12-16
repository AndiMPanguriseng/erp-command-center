import { ExpenseStatus } from '../../../generated/prisma/enums.js';
export declare class GetExpensesQueryDto {
    status?: ExpenseStatus;
    projectId?: string;
}
