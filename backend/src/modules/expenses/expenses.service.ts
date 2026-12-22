import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  decimalToNumber,
  toPrismaDecimal,
  type AuthenticatedUser,
  type DecimalLike,
} from '../../common/index.js';
import type { Prisma } from '../../generated/prisma/client.js';
import {
  ExpenseStatus,
  ProjectStatus,
  Role,
} from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateExpenseDto } from './dto/create-expense.dto.js';
import type { GetExpensesQueryDto } from './dto/get-expenses-query.dto.js';
import type { RejectExpenseDto } from './dto/reject-expense.dto.js';

const USER_SUMMARY_SELECT = {
  id: true,
  fullName: true,
  email: true,
  role: true,
} as const;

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
} as const;

@Injectable()
export class ExpensesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateExpenseDto, currentUser: AuthenticatedUser) {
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
      throw new ForbiddenException(
        'Anda bukan PIC lapangan untuk proyek ini',
      );
    }

    if (
      project.status !== ProjectStatus.APPROVED &&
      project.status !== ProjectStatus.SURVEY &&
      project.status !== ProjectStatus.IN_PROGRESS
    ) {
      throw new BadRequestException(
        'Klaim biaya hanya dapat diajukan untuk proyek yang sedang berjalan',
      );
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

  async findAll(query: GetExpensesQueryDto, currentUser: AuthenticatedUser) {
    const where: Prisma.ExpenseWhereInput = {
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

  async approve(id: string, currentUser: AuthenticatedUser) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.expense.findUnique({
        where: { id },
        select: { id: true, status: true },
      });

      if (!existing) {
        throw new NotFoundException('Klaim biaya tidak ditemukan');
      }

      if (existing.status !== ExpenseStatus.PENDING) {
        throw new BadRequestException(
          'Hanya klaim biaya berstatus PENDING yang dapat disetujui',
        );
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
        throw new BadRequestException(
          'Hanya klaim biaya berstatus PENDING yang dapat disetujui',
        );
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

  async reject(
    id: string,
    dto: RejectExpenseDto,
    currentUser: AuthenticatedUser,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.expense.findUnique({
        where: { id },
        select: { id: true, status: true },
      });

      if (!existing) {
        throw new NotFoundException('Klaim biaya tidak ditemukan');
      }

      if (existing.status !== ExpenseStatus.PENDING) {
        throw new BadRequestException(
          'Hanya klaim biaya berstatus PENDING yang dapat ditolak',
        );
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
        throw new BadRequestException(
          'Hanya klaim biaya berstatus PENDING yang dapat ditolak',
        );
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

  private serializeExpense<T extends { amount: DecimalLike }>(expense: T) {
    return {
      ...expense,
      amount: decimalToNumber(expense.amount),
    };
  }
}
