import { type AuthenticatedUser } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreateInvoiceDto } from './dto/create-invoice.dto.js';
import { GetInvoicesQueryDto } from './dto/get-invoices-query.dto.js';
import { FinanceService } from './finance.service.js';
export declare class InvoicesController {
    private readonly financeService;
    constructor(financeService: FinanceService);
    create(dto: CreateInvoiceDto, user: AuthenticatedUser): Promise<{
        project: {
            id: string;
            client: {
                id: string;
                email: string | null;
                companyName: string;
                contactPerson: string;
                phone: string;
                address: string | null;
            };
            status: import("../../generated/prisma/enums.js").ProjectStatus;
            title: string;
            projectCode: string;
        };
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
    } & {
        payments?: {
            amountPaid: number;
        }[] | undefined;
        amount: number;
        totalPaid: number;
        remaining: number;
    }>;
    findAll(query: GetInvoicesQueryDto): Promise<({
        project: {
            id: string;
            client: {
                id: string;
                email: string | null;
                companyName: string;
                contactPerson: string;
                phone: string;
                address: string | null;
            };
            status: import("../../generated/prisma/enums.js").ProjectStatus;
            title: string;
            projectCode: string;
        };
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
    } & {
        payments?: {
            amountPaid: number;
        }[] | undefined;
        amount: number;
        totalPaid: number;
        remaining: number;
    })[]>;
}
