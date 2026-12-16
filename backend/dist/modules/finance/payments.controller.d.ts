import { type AuthenticatedUser } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { FinanceService } from './finance.service.js';
export declare class PaymentsController {
    private readonly financeService;
    constructor(financeService: FinanceService);
    create(dto: CreatePaymentDto, user: AuthenticatedUser): Promise<{
        invoice: {
            id: string;
            invoiceNumber: string;
            amount: number;
            dueDate: Date;
            status: "PARTIAL" | "PAID";
            totalPaid: number;
            remaining: number;
        };
        verifiedBy: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        };
        id: string;
        createdAt: Date;
        invoiceId: string;
        amountPaid: import("@prisma/client-runtime-utils").Decimal & number;
        paymentDate: Date;
        method: string;
        proofUrl: string | null;
        verifiedById: string;
    }>;
}
