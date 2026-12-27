var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, Injectable, NotFoundException, } from '@nestjs/common';
import { decimalToNumber, toPrismaDecimal, } from '../../common/index.js';
import { Prisma } from '../../generated/prisma/client.js';
import { InvoiceStatus, ProjectStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
const USER_SUMMARY_SELECT = {
    id: true,
    fullName: true,
    email: true,
    role: true,
};
const PAYMENT_INCLUDE = {
    verifiedBy: { select: USER_SUMMARY_SELECT },
    invoice: {
        select: {
            id: true,
            invoiceNumber: true,
            status: true,
            amount: true,
            dueDate: true,
        },
    },
};
const INVOICE_INCLUDE = {
    project: {
        select: {
            id: true,
            projectCode: true,
            title: true,
            status: true,
            client: {
                select: {
                    id: true,
                    companyName: true,
                    contactPerson: true,
                    phone: true,
                    email: true,
                    address: true,
                },
            },
        },
    },
    payments: {
        orderBy: { paymentDate: 'desc' },
        include: { verifiedBy: { select: USER_SUMMARY_SELECT } },
    },
};
let FinanceService = class FinanceService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createInvoice(dto, currentUser) {
        return this.prisma.$transaction(async (tx) => {
            const locked = await tx.$queryRaw `
        SELECT id FROM projects WHERE id = ${dto.projectId} FOR UPDATE
      `;
            if (locked.length === 0) {
                throw new NotFoundException('Proyek tidak ditemukan');
            }
            const project = await tx.project.findUnique({
                where: { id: dto.projectId },
                select: {
                    id: true,
                    projectCode: true,
                    status: true,
                    contractValue: true,
                    contract: {
                        select: {
                            quotation: { select: { taxRate: true } },
                        },
                    },
                    invoices: { select: { amount: true } },
                },
            });
            if (!project) {
                throw new NotFoundException('Proyek tidak ditemukan');
            }
            if (project.status === ProjectStatus.PENDING_APPROVAL ||
                project.status === ProjectStatus.CANCELLED) {
                throw new BadRequestException('Tagihan hanya dapat dibuat untuk proyek yang sudah disetujui');
            }
            const contractValue = toPrismaDecimal(project.contractValue);
            const existingTotal = project.invoices.reduce((sum, invoice) => sum.add(toPrismaDecimal(invoice.amount)), new Prisma.Decimal(0));
            const amountDecimal = toPrismaDecimal(dto.amount);
            if (existingTotal.add(amountDecimal).gt(contractValue)) {
                throw new BadRequestException('Total tagihan melebihi nilai kontrak proyek');
            }
            const resolvedTaxRateNum = dto.taxRate ??
                (project.contract?.quotation?.taxRate !== undefined
                    ? decimalToNumber(project.contract.quotation.taxRate)
                    : 0);
            const taxRateDecimal = new Prisma.Decimal(resolvedTaxRateNum);
            const subtotalDecimal = resolvedTaxRateNum > 0
                ? amountDecimal
                    .div(new Prisma.Decimal(1).add(taxRateDecimal.div(100)))
                    .toDecimalPlaces(2)
                : amountDecimal;
            const taxAmountDecimal = amountDecimal.sub(subtotalDecimal);
            const termLabel = dto.termLabel?.trim() || null;
            const invoiceNumber = await this.generateInvoiceNumber(tx);
            const created = await tx.invoice.create({
                data: {
                    invoiceNumber,
                    projectId: dto.projectId,
                    termLabel,
                    subtotal: subtotalDecimal,
                    taxRate: taxRateDecimal,
                    taxAmount: taxAmountDecimal,
                    amount: amountDecimal,
                    dueDate: new Date(dto.dueDate),
                    status: InvoiceStatus.UNPAID,
                },
                include: INVOICE_INCLUDE,
            });
            await tx.auditLog.create({
                data: {
                    userId: currentUser.id,
                    entityName: 'Invoice',
                    entityId: created.id,
                    action: 'CREATE_INVOICE',
                    newValue: {
                        invoiceNumber: created.invoiceNumber,
                        projectId: created.projectId,
                        projectCode: project.projectCode,
                        termLabel,
                        amount: decimalToNumber(created.amount),
                        dueDate: created.dueDate.toISOString(),
                    },
                },
            });
            return this.serializeInvoice(created);
        });
    }
    async findAllInvoices(query) {
        const where = {
            ...(query.status ? { status: query.status } : {}),
            ...(query.projectId ? { projectId: query.projectId } : {}),
        };
        const invoices = await this.prisma.invoice.findMany({
            where,
            include: INVOICE_INCLUDE,
            orderBy: { createdAt: 'desc' },
            take: 200,
        });
        return invoices.map((invoice) => this.serializeInvoice(invoice));
    }
    async createPayment(dto, currentUser) {
        return this.prisma.$transaction(async (tx) => {
            const locked = await tx.$queryRaw `
        SELECT id FROM invoices WHERE id = ${dto.invoiceId} FOR UPDATE
      `;
            if (locked.length === 0) {
                throw new NotFoundException('Tagihan tidak ditemukan');
            }
            const invoice = await tx.invoice.findUnique({
                where: { id: dto.invoiceId },
                include: {
                    payments: { select: { amountPaid: true } },
                },
            });
            if (!invoice) {
                throw new NotFoundException('Tagihan tidak ditemukan');
            }
            if (invoice.status === InvoiceStatus.PAID) {
                throw new BadRequestException('Tagihan ini sudah lunas');
            }
            const invoiceAmount = toPrismaDecimal(invoice.amount);
            const previouslyPaid = invoice.payments.reduce((sum, payment) => sum.add(toPrismaDecimal(payment.amountPaid)), new Prisma.Decimal(0));
            const amountPaidDecimal = toPrismaDecimal(dto.amountPaid);
            const totalPaid = previouslyPaid.add(amountPaidDecimal);
            if (totalPaid.gt(invoiceAmount)) {
                throw new BadRequestException('Nominal pembayaran melebihi sisa tagihan');
            }
            const nextStatus = totalPaid.gte(invoiceAmount)
                ? InvoiceStatus.PAID
                : InvoiceStatus.PARTIAL;
            const payment = await tx.payment.create({
                data: {
                    invoiceId: invoice.id,
                    amountPaid: amountPaidDecimal,
                    paymentDate: dto.paymentDate ? new Date(dto.paymentDate) : new Date(),
                    method: dto.method.trim(),
                    proofUrl: dto.proofUrl?.trim() || null,
                    verifiedById: currentUser.id,
                },
                include: PAYMENT_INCLUDE,
            });
            await tx.invoice.update({
                where: { id: invoice.id },
                data: { status: nextStatus },
            });
            await tx.auditLog.create({
                data: {
                    userId: currentUser.id,
                    entityName: 'Invoice',
                    entityId: invoice.id,
                    action: 'RECORD_PAYMENT',
                    oldValue: { status: invoice.status },
                    newValue: {
                        status: nextStatus,
                        invoiceNumber: invoice.invoiceNumber,
                        paymentId: payment.id,
                        amountPaid: decimalToNumber(amountPaidDecimal),
                        totalPaid: decimalToNumber(totalPaid),
                    },
                },
            });
            const remaining = invoiceAmount.sub(totalPaid);
            return {
                ...this.serializePayment(payment),
                invoice: {
                    id: invoice.id,
                    invoiceNumber: invoice.invoiceNumber,
                    amount: decimalToNumber(invoiceAmount),
                    dueDate: invoice.dueDate,
                    status: nextStatus,
                    totalPaid: decimalToNumber(totalPaid),
                    remaining: decimalToNumber(remaining),
                },
            };
        });
    }
    serializePayment(payment) {
        return {
            ...payment,
            amountPaid: decimalToNumber(payment.amountPaid),
            ...(payment.invoice
                ? {
                    invoice: {
                        ...payment.invoice,
                        amount: decimalToNumber(payment.invoice.amount),
                    },
                }
                : {}),
        };
    }
    serializeInvoice(invoice) {
        const amountDecimal = toPrismaDecimal(invoice.amount);
        const totalPaid = (invoice.payments ?? []).reduce((sum, payment) => sum.add(toPrismaDecimal(payment.amountPaid)), new Prisma.Decimal(0));
        const remaining = amountDecimal.sub(totalPaid);
        return {
            ...invoice,
            subtotal: invoice.subtotal !== undefined
                ? decimalToNumber(invoice.subtotal)
                : decimalToNumber(amountDecimal),
            taxRate: invoice.taxRate !== undefined ? decimalToNumber(invoice.taxRate) : 0,
            taxAmount: invoice.taxAmount !== undefined ? decimalToNumber(invoice.taxAmount) : 0,
            amount: decimalToNumber(amountDecimal),
            totalPaid: decimalToNumber(totalPaid),
            remaining: decimalToNumber(remaining.isNegative() ? new Prisma.Decimal(0) : remaining),
            ...(invoice.payments
                ? {
                    payments: invoice.payments.map((payment) => ({
                        ...payment,
                        amountPaid: decimalToNumber(payment.amountPaid),
                    })),
                }
                : {}),
        };
    }
    async generateInvoiceNumber(tx) {
        const year = new Date().getFullYear();
        const prefix = `INV-${year}-`;
        const latest = await tx.invoice.findFirst({
            where: { invoiceNumber: { startsWith: prefix } },
            orderBy: { invoiceNumber: 'desc' },
            select: { invoiceNumber: true },
        });
        let nextSeq = 1;
        if (latest) {
            const parsed = Number.parseInt(latest.invoiceNumber.slice(prefix.length), 10);
            if (Number.isFinite(parsed) && parsed >= 0) {
                nextSeq = parsed + 1;
            }
        }
        return `${prefix}${String(nextSeq).padStart(3, '0')}`;
    }
};
FinanceService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], FinanceService);
export { FinanceService };
