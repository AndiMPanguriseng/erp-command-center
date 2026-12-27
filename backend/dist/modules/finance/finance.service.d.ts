import { type AuthenticatedUser } from '../../common/index.js';
import { InvoiceStatus, ProjectStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateInvoiceDto } from './dto/create-invoice.dto.js';
import type { CreatePaymentDto } from './dto/create-payment.dto.js';
import type { GetInvoicesQueryDto } from './dto/get-invoices-query.dto.js';
export declare class FinanceService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createInvoice(dto: CreateInvoiceDto, currentUser: AuthenticatedUser): Promise<{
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
            status: ProjectStatus;
            title: string;
            projectCode: string;
        };
        payments: ({
            verifiedBy: {
                id: string;
                email: string;
                fullName: string;
                role: import("../../generated/prisma/enums.js").Role;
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
        status: InvoiceStatus;
        subtotal: import("@prisma/client-runtime-utils").Decimal;
        taxRate: import("@prisma/client-runtime-utils").Decimal;
        taxAmount: import("@prisma/client-runtime-utils").Decimal;
        projectId: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
        invoiceNumber: string;
        termLabel: string | null;
        dueDate: Date;
    } & {
        payments?: {
            amountPaid: number;
        }[] | undefined;
        subtotal: number;
        taxRate: number;
        taxAmount: number;
        amount: number;
        totalPaid: number;
        remaining: number;
    }>;
    findAllInvoices(query: GetInvoicesQueryDto): Promise<({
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
            status: ProjectStatus;
            title: string;
            projectCode: string;
        };
        payments: ({
            verifiedBy: {
                id: string;
                email: string;
                fullName: string;
                role: import("../../generated/prisma/enums.js").Role;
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
        status: InvoiceStatus;
        subtotal: import("@prisma/client-runtime-utils").Decimal;
        taxRate: import("@prisma/client-runtime-utils").Decimal;
        taxAmount: import("@prisma/client-runtime-utils").Decimal;
        projectId: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
        invoiceNumber: string;
        termLabel: string | null;
        dueDate: Date;
    } & {
        payments?: {
            amountPaid: number;
        }[] | undefined;
        subtotal: number;
        taxRate: number;
        taxAmount: number;
        amount: number;
        totalPaid: number;
        remaining: number;
    })[]>;
    createPayment(dto: CreatePaymentDto, currentUser: AuthenticatedUser): Promise<{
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
            role: import("../../generated/prisma/enums.js").Role;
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
    private serializePayment;
    private serializeInvoice;
    private generateInvoiceNumber;
}
