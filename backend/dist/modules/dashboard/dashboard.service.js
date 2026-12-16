var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { decimalToNumber, toPrismaDecimal, } from '../../common/index.js';
import { Prisma } from '../../generated/prisma/client.js';
import { ExpenseStatus, InvoiceStatus, ProjectStatus, } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
let DashboardService = class DashboardService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getSummary() {
        const projects = await this.prisma.project.findMany({
            where: {
                status: {
                    notIn: [ProjectStatus.PENDING_APPROVAL, ProjectStatus.CANCELLED],
                },
            },
            select: {
                id: true,
                projectCode: true,
                title: true,
                contractValue: true,
                estimatedCost: true,
                status: true,
                expenses: {
                    where: { status: ExpenseStatus.APPROVED },
                    select: { amount: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        const invoices = await this.prisma.invoice.findMany({
            where: {
                status: {
                    in: [
                        InvoiceStatus.UNPAID,
                        InvoiceStatus.PARTIAL,
                        InvoiceStatus.OVERDUE,
                    ],
                },
            },
            select: {
                amount: true,
                payments: { select: { amountPaid: true } },
            },
        });
        const zero = new Prisma.Decimal(0);
        let totalRevenue = zero;
        let realNetProfit = zero;
        let activeProjectsCount = 0;
        const profitComparisonChart = projects.map((project) => {
            const contractValue = toPrismaDecimal(project.contractValue);
            const estimatedCost = toPrismaDecimal(project.estimatedCost);
            const approvedExpenses = project.expenses.reduce((sum, expense) => sum.add(toPrismaDecimal(expense.amount)), zero);
            const realProfit = contractValue.sub(approvedExpenses);
            const estimatedProfit = contractValue.sub(estimatedCost);
            totalRevenue = totalRevenue.add(contractValue);
            realNetProfit = realNetProfit.add(realProfit);
            if (project.status === ProjectStatus.APPROVED ||
                project.status === ProjectStatus.SURVEY ||
                project.status === ProjectStatus.IN_PROGRESS) {
                activeProjectsCount += 1;
            }
            return {
                projectId: project.id,
                projectCode: project.projectCode,
                title: project.title,
                estimatedProfit: decimalToNumber(estimatedProfit),
                realProfit: decimalToNumber(realProfit),
            };
        });
        const pendingReceivables = invoices.reduce((sum, invoice) => {
            const amount = toPrismaDecimal(invoice.amount);
            const paid = invoice.payments.reduce((paidSum, payment) => paidSum.add(toPrismaDecimal(payment.amountPaid)), zero);
            const remaining = amount.sub(paid);
            return sum.add(remaining.isNegative() ? zero : remaining);
        }, zero);
        return {
            totalRevenue: decimalToNumber(totalRevenue),
            realNetProfit: decimalToNumber(realNetProfit),
            pendingReceivables: decimalToNumber(pendingReceivables),
            activeProjectsCount,
            profitComparisonChart,
        };
    }
    async getMap(query) {
        const where = {
            ...(query.status ? { status: query.status } : {}),
            ...(query.province
                ? { province: { equals: query.province, mode: 'insensitive' } }
                : {}),
            ...(query.city
                ? { city: { equals: query.city, mode: 'insensitive' } }
                : {}),
            ...(query.salesId
                ? { client: { assignedSalesId: query.salesId } }
                : {}),
        };
        const projects = await this.prisma.project.findMany({
            where,
            include: {
                client: {
                    select: {
                        id: true,
                        companyName: true,
                        assignedSalesId: true,
                        assignedSales: {
                            select: { id: true, fullName: true },
                        },
                    },
                },
                fieldLead: {
                    select: { id: true, fullName: true },
                },
                expenses: {
                    select: { status: true, amount: true },
                },
                invoices: {
                    select: {
                        status: true,
                        amount: true,
                        dueDate: true,
                        payments: { select: { amountPaid: true } },
                    },
                },
                logs: {
                    where: { photoUrl: { not: null } },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    select: { photoUrl: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        const now = new Date();
        const zero = new Prisma.Decimal(0);
        return projects.map((project) => {
            const contractValue = toPrismaDecimal(project.contractValue);
            const estimatedCost = toPrismaDecimal(project.estimatedCost);
            const approvedExpenses = project.expenses
                .filter((expense) => expense.status === ExpenseStatus.APPROVED)
                .reduce((sum, expense) => sum.add(toPrismaDecimal(expense.amount)), zero);
            const realNetProfit = contractValue.sub(approvedExpenses);
            const isOverdue = project.deadline !== null &&
                project.deadline.getTime() < now.getTime() &&
                project.status !== ProjectStatus.COMPLETED;
            const isOverBudget = approvedExpenses.gt(estimatedCost);
            const hasPendingExpense = project.expenses.some((expense) => expense.status === ExpenseStatus.PENDING);
            const hasOutstandingInvoice = project.invoices.some((invoice) => invoice.status === InvoiceStatus.UNPAID ||
                invoice.status === InvoiceStatus.PARTIAL);
            const pinColor = isOverdue || isOverBudget
                ? 'RED'
                : hasPendingExpense || hasOutstandingInvoice
                    ? 'AMBER'
                    : 'GREEN';
            let totalInvoiced = zero;
            let totalPaid = zero;
            let hasOverdueInvoice = false;
            for (const invoice of project.invoices) {
                totalInvoiced = totalInvoiced.add(toPrismaDecimal(invoice.amount));
                for (const payment of invoice.payments) {
                    totalPaid = totalPaid.add(toPrismaDecimal(payment.amountPaid));
                }
                if (invoice.status !== InvoiceStatus.PAID &&
                    invoice.dueDate.getTime() < now.getTime()) {
                    hasOverdueInvoice = true;
                }
            }
            let paymentStatus;
            if (totalInvoiced.gt(0) && totalPaid.gte(totalInvoiced)) {
                paymentStatus = InvoiceStatus.PAID;
            }
            else if (hasOverdueInvoice) {
                paymentStatus = InvoiceStatus.OVERDUE;
            }
            else if (totalPaid.gt(0)) {
                paymentStatus = InvoiceStatus.PARTIAL;
            }
            else {
                paymentStatus = InvoiceStatus.UNPAID;
            }
            return {
                id: project.id,
                projectCode: project.projectCode,
                title: project.title,
                status: project.status,
                province: project.province,
                city: project.city,
                locationAddress: project.locationAddress,
                latitude: project.latitude,
                longitude: project.longitude,
                deadline: project.deadline,
                progressPercent: project.progressPercent,
                clientId: project.clientId,
                clientName: project.client.companyName,
                salesId: project.client.assignedSalesId,
                salesName: project.client.assignedSales.fullName,
                fieldLeadId: project.fieldLeadId,
                fieldLeadName: project.fieldLead?.fullName ?? null,
                latestPhotoUrl: project.logs[0]?.photoUrl ?? null,
                contractValue: decimalToNumber(contractValue),
                estimatedCost: decimalToNumber(estimatedCost),
                approvedExpenses: decimalToNumber(approvedExpenses),
                realNetProfit: decimalToNumber(realNetProfit),
                paymentStatus,
                pinColor,
            };
        });
    }
};
DashboardService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], DashboardService);
export { DashboardService };
//# sourceMappingURL=dashboard.service.js.map