export declare const MEP_EXPENSE_CATEGORIES: readonly ["SPAREPART", "CONSUMABLES", "EQUIPMENT_RENTAL", "TRANSPORT", "SUBCONTRACTOR", "OTHER"];
export type MepExpenseCategory = (typeof MEP_EXPENSE_CATEGORIES)[number];
export declare class CreateExpenseDto {
    projectId: string;
    category: string;
    description: string;
    amount: number;
    receiptUrl?: string;
    expenseDate?: string;
}
