var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { decimalToNumber, toPrismaDecimal, } from '../../common/index.js';
import { ExpenseStatus, ProjectStatus, Role, } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
const USER_SUMMARY_SELECT = {
    id: true,
    fullName: true,
    email: true,
    role: true,
};
const EXPENSE_INCLUDE = {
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
                },
            },
        },
    },
    submittedBy: { select: USER_SUMMARY_SELECT },
    approvedBy: { select: USER_SUMMARY_SELECT },
};
let ExpensesService = class ExpensesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, currentUser) {
        const project = await this.prisma.project.findUnique({
            where: { id: dto.projectId },
            select: {
                id: true,
                fieldLeadId: true,
                status: true,
            },
        });
        if (!project) {
            throw new NotFoundException('Proyek tidak ditemukan');
        }
        if (project.fieldLeadId !== currentUser.id) {
            throw new ForbiddenException('Anda bukan PIC lapangan untuk proyek ini');
        }
        if (project.status !== ProjectStatus.APPROVED &&
            project.status !== ProjectStatus.SURVEY &&
            project.status !== ProjectStatus.IN_PROGRESS) {
            throw new BadRequestException('Klaim biaya hanya dapat diajukan untuk proyek yang sedang berjalan');
        }
        const created = await this.prisma.expense.create({
            data: {
                projectId: dto.projectId,
                submittedById: currentUser.id,
                category: dto.category.trim(),
                description: dto.description.trim(),
                amount: toPrismaDecimal(dto.amount),
                receiptUrl: dto.receiptUrl?.trim() || null,
                status: ExpenseStatus.PENDING,
                expenseDate: dto.expenseDate ? new Date(dto.expenseDate) : new Date(),
            },
            include: EXPENSE_INCLUDE,
        });
        return this.serializeExpense(created);
    }
    async findAll(query, currentUser) {
        const where = {
            ...(query.status ? { status: query.status } : {}),
            ...(query.projectId ? { projectId: query.projectId } : {}),
        };
        if (currentUser.role === Role.FIELD_STAFF) {
            where.submittedById = currentUser.id;
        }
        const expenses = await this.prisma.expense.findMany({
            where,
            include: EXPENSE_INCLUDE,
            orderBy: { createdAt: 'desc' },
            take: 200,
        });
        return expenses.map((expense) => this.serializeExpense(expense));
    }
    async approve(id, currentUser) {
        return this.prisma.$transaction(async (tx) => {
            const existing = await tx.expense.findUnique({
                where: { id },
                select: { id: true, status: true },
            });
            if (!existing) {
                throw new NotFoundException('Klaim biaya tidak ditemukan');
            }
            if (existing.status !== ExpenseStatus.PENDING) {
                throw new BadRequestException('Hanya klaim biaya berstatus PENDING yang dapat disetujui');
            }
            const result = await tx.expense.updateMany({
                where: { id, status: ExpenseStatus.PENDING },
                data: {
                    status: ExpenseStatus.APPROVED,
                    approvedById: currentUser.id,
                    rejectionReason: null,
                },
            });
            if (result.count !== 1) {
                throw new BadRequestException('Hanya klaim biaya berstatus PENDING yang dapat disetujui');
            }
            const updated = await tx.expense.findUniqueOrThrow({
                where: { id },
                include: EXPENSE_INCLUDE,
            });
            await tx.auditLog.create({
                data: {
                    userId: currentUser.id,
                    entityName: 'Expense',
                    entityId: updated.id,
                    action: 'APPROVE_EXPENSE',
                    oldValue: { status: existing.status },
                    newValue: {
                        status: ExpenseStatus.APPROVED,
                        projectId: updated.projectId,
                        amount: decimalToNumber(updated.amount),
                    },
                },
            });
            return this.serializeExpense(updated);
        });
    }
    async reject(id, dto, currentUser) {
        return this.prisma.$transaction(async (tx) => {
            const existing = await tx.expense.findUnique({
                where: { id },
                select: { id: true, status: true },
            });
            if (!existing) {
                throw new NotFoundException('Klaim biaya tidak ditemukan');
            }
            if (existing.status !== ExpenseStatus.PENDING) {
                throw new BadRequestException('Hanya klaim biaya berstatus PENDING yang dapat ditolak');
            }
            const rejectionReason = dto.rejectionReason.trim();
            const result = await tx.expense.updateMany({
                where: { id, status: ExpenseStatus.PENDING },
                data: {
                    status: ExpenseStatus.REJECTED,
                    approvedById: currentUser.id,
                    rejectionReason,
                },
            });
            if (result.count !== 1) {
                throw new BadRequestException('Hanya klaim biaya berstatus PENDING yang dapat ditolak');
            }
            const updated = await tx.expense.findUniqueOrThrow({
                where: { id },
                include: EXPENSE_INCLUDE,
            });
            await tx.auditLog.create({
                data: {
                    userId: currentUser.id,
                    entityName: 'Expense',
                    entityId: updated.id,
                    action: 'REJECT_EXPENSE',
                    oldValue: { status: existing.status },
                    newValue: {
                        status: ExpenseStatus.REJECTED,
                        projectId: updated.projectId,
                        rejectionReason,
                    },
                },
            });
            return this.serializeExpense(updated);
        });
    }
    serializeExpense(expense) {
        return {
            ...expense,
            amount: decimalToNumber(expense.amount),
        };
    }
};
ExpensesService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], ExpensesService);
export { ExpensesService };
