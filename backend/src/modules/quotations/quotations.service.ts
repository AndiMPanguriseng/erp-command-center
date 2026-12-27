import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  decimalToNumber,
  LIST_PAGE_SIZE_DEFAULT,
  MONEY_MAX,
  toPrismaDecimal,
  type AuthenticatedUser,
  type DecimalLike,
} from '../../common/index.js';
import { Prisma } from '../../generated/prisma/client.js';
import {
  QuotationStatus,
  Role,
  ServiceType,
} from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateQuotationDto } from './dto/create-quotation.dto.js';
import type { GetQuotationsQueryDto } from './dto/get-quotations-query.dto.js';
import type { UpdateQuotationStatusDto } from './dto/update-quotation-status.dto.js';

const QUOTATION_INCLUDE = {
  client: {
    select: {
      id: true,
      companyName: true,
      contactPerson: true,
      phone: true,
      email: true,
      type: true,
    },
  },
  sales: {
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
    },
  },
  items: {
    orderBy: { sortOrder: 'asc' as const },
  },
  contract: {
    select: {
      id: true,
      contractNumber: true,
      status: true,
    },
  },
} as const;

const LIST_LIMIT = 200;

// Allowed status transitions for SALES. The terminal states (WON/LOST) cannot
// be reopened through the status endpoint.
const ALLOWED_TRANSITIONS: Record<QuotationStatus, QuotationStatus[]> = {
  [QuotationStatus.DRAFT]: [QuotationStatus.SENT],
  [QuotationStatus.SENT]: [QuotationStatus.NEGOTIATION, QuotationStatus.LOST],
  [QuotationStatus.NEGOTIATION]: [QuotationStatus.LOST],
  [QuotationStatus.WON]: [],
  [QuotationStatus.LOST]: [],
};

@Injectable()
export class QuotationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: GetQuotationsQueryDto, currentUser: AuthenticatedUser) {
    const where: Prisma.QuotationWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.clientId ? { clientId: query.clientId } : {}),
      // IDOR guard: SALES only lists own quotations.
      ...(currentUser.role === Role.SALES
        ? { salesId: currentUser.id }
        : {}),
    };

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { quotationCode: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } },
        { client: { companyName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    // Backward-compatible mode: callers that do not send page/limit receive a
    // plain array capped at LIST_LIMIT (used by dashboards and dropdown refs).
    if (query.page === undefined && query.limit === undefined) {
      const quotations = await this.prisma.quotation.findMany({
        where,
        include: QUOTATION_INCLUDE,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: LIST_LIMIT,
      });
      return quotations.map((quotation) => this.serializeQuotation(quotation));
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? LIST_PAGE_SIZE_DEFAULT;
    const { ids, total } = await this.findPaginatedIds(
      query,
      currentUser,
      page,
      limit,
    );

    const rows = await this.prisma.quotation.findMany({
      where: { id: { in: ids } },
      include: QUOTATION_INCLUDE,
    });
    const byId = new Map(rows.map((row) => [row.id, row]));
    const data = ids
      .map((id) => byId.get(id))
      .filter((row): row is NonNullable<typeof row> => Boolean(row))
      .map((quotation) => this.serializeQuotation(quotation));

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async findOne(id: string, currentUser: AuthenticatedUser) {
    const quotation = await this.prisma.quotation.findFirst({
      // IDOR guard: SALES only reads own quotations.
      where: {
        id,
        ...(currentUser.role === Role.SALES
          ? { salesId: currentUser.id }
          : {}),
      },
      include: QUOTATION_INCLUDE,
    });

    if (!quotation) {
      throw new NotFoundException('Penawaran tidak ditemukan');
    }

    return this.serializeQuotation(quotation);
  }

  async create(dto: CreateQuotationDto, currentUser: AuthenticatedUser) {
    const client = await this.prisma.client.findUnique({
      where: { id: dto.clientId },
      select: { id: true, assignedSalesId: true },
    });

    // IDOR guard: SALES may only quote for own clients.
    if (
      !client ||
      (currentUser.role === Role.SALES &&
        client.assignedSalesId !== currentUser.id)
    ) {
      throw new NotFoundException('Klien tidak ditemukan');
    }

    const hasItems = Array.isArray(dto.items) && dto.items.length > 0;
    const zero = new Prisma.Decimal(0);
    const taxRateDecimal = new Prisma.Decimal(
      dto.taxRate ?? (hasItems ? 11 : 0),
    );

    let subtotalDecimal: Prisma.Decimal;
    let taxAmountDecimal: Prisma.Decimal;
    let totalAmountDecimal: Prisma.Decimal;

    const itemCreates: Prisma.QuotationItemCreateWithoutQuotationInput[] = [];

    if (hasItems && dto.items) {
      subtotalDecimal = dto.items.reduce((acc, item, index) => {
        const qtyDecimal = toPrismaDecimal(item.quantity);
        const unitPriceDecimal = toPrismaDecimal(item.unitPrice);
        const lineTotal = qtyDecimal.mul(unitPriceDecimal).toDecimalPlaces(2);

        itemCreates.push({
          category: item.category,
          description: item.description.trim(),
          quantity: qtyDecimal,
          unit: item.unit.trim(),
          unitPrice: unitPriceDecimal,
          lineTotal,
          sortOrder: index,
        });

        return acc.add(lineTotal);
      }, zero);

      taxAmountDecimal = subtotalDecimal
        .mul(taxRateDecimal)
        .div(100)
        .toDecimalPlaces(2);
      totalAmountDecimal = subtotalDecimal.add(taxAmountDecimal);
    } else {
      if (dto.totalAmount === undefined || dto.totalAmount <= 0) {
        throw new BadRequestException(
          'Total nilai penawaran harus lebih dari 0',
        );
      }
      subtotalDecimal = toPrismaDecimal(dto.totalAmount);
      taxAmountDecimal = subtotalDecimal
        .mul(taxRateDecimal)
        .div(100)
        .toDecimalPlaces(2);
      totalAmountDecimal = subtotalDecimal.add(taxAmountDecimal);
    }

    if (totalAmountDecimal.lte(0)) {
      throw new BadRequestException(
        'Total nilai penawaran harus lebih dari 0',
      );
    }

    if (totalAmountDecimal.gt(MONEY_MAX)) {
      throw new BadRequestException(
        'Total nilai penawaran melebihi batas yang diizinkan',
      );
    }

    const quotationCode = await this.generateQuotationCode();

    const created = await this.prisma.quotation.create({
      data: {
        quotationCode,
        clientId: dto.clientId,
        salesId: currentUser.id,
        serviceType: dto.serviceType ?? ServiceType.INSTALLATION,
        title: dto.title.trim(),
        scopeOfWork: dto.scopeOfWork.trim(),
        subtotal: subtotalDecimal,
        taxRate: taxRateDecimal,
        taxAmount: taxAmountDecimal,
        totalAmount: totalAmountDecimal,
        status: QuotationStatus.DRAFT,
        validUntil: dto.validUntil ? new Date(dto.validUntil) : null,
        ...(itemCreates.length > 0
          ? { items: { create: itemCreates } }
          : {}),
      },
      include: QUOTATION_INCLUDE,
    });

    return this.serializeQuotation(created);
  }

  async updateStatus(
    id: string,
    dto: UpdateQuotationStatusDto,
    currentUser: AuthenticatedUser,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.quotation.findUnique({
        where: { id },
        select: {
          id: true,
          quotationCode: true,
          status: true,
          salesId: true,
        },
      });

      // IDOR guard: hide other sales' quotations as not found.
      if (
        !existing ||
        (currentUser.role === Role.SALES && existing.salesId !== currentUser.id)
      ) {
        throw new NotFoundException('Penawaran tidak ditemukan');
      }

      const allowedNext = ALLOWED_TRANSITIONS[existing.status];
      if (!allowedNext.includes(dto.status)) {
        throw new BadRequestException(
          `Status ${existing.status} tidak dapat diubah menjadi ${dto.status}`,
        );
      }

      const updated = await tx.quotation.update({
        where: { id },
        data: { status: dto.status },
        include: QUOTATION_INCLUDE,
      });

      await tx.auditLog.create({
        data: {
          userId: currentUser.id,
          entityName: 'Quotation',
          entityId: updated.id,
          action: 'UPDATE_QUOTATION_STATUS',
          oldValue: { status: existing.status },
          newValue: {
            status: dto.status,
            quotationCode: existing.quotationCode,
          },
        },
      });

      return this.serializeQuotation(updated);
    });
  }

  /**
   * Fetches ordered IDs for the paginated table. A CASE expression sorts by
   * status priority: SENT, NEGOTIATION, WON, LOST, DRAFT. All values are bound
   * parameters via Prisma.sql (never string concatenation).
   */
  private async findPaginatedIds(
    query: GetQuotationsQueryDto,
    currentUser: AuthenticatedUser,
    page: number,
    limit: number,
  ): Promise<{ ids: string[]; total: number }> {
    const conditions: Prisma.Sql[] = [];

    if (query.status) {
      conditions.push(Prisma.sql`q.status::text = ${query.status}`);
    }
    if (query.clientId) {
      conditions.push(Prisma.sql`q."clientId" = ${query.clientId}`);
    }
    if (currentUser.role === Role.SALES) {
      conditions.push(Prisma.sql`q."salesId" = ${currentUser.id}`);
    }
    const search = query.search?.trim();
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        Prisma.sql`(q."quotationCode" ILIKE ${pattern} OR q.title ILIKE ${pattern} OR c."companyName" ILIKE ${pattern})`,
      );
    }

    const whereSql =
      conditions.length > 0
        ? Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`
        : Prisma.empty;
    const skip = (page - 1) * limit;

    const [idRows, countRows] = await Promise.all([
      this.prisma.$queryRaw<{ id: string }[]>(Prisma.sql`
        SELECT q.id
        FROM "quotations" q
        JOIN "clients" c ON c.id = q."clientId"
        ${whereSql}
        ORDER BY CASE q.status::text
          WHEN 'SENT' THEN 1
          WHEN 'NEGOTIATION' THEN 2
          WHEN 'WON' THEN 3
          WHEN 'LOST' THEN 4
          WHEN 'DRAFT' THEN 5
          ELSE 6
        END ASC,
        q."createdAt" DESC,
        q.id DESC
        LIMIT ${limit} OFFSET ${skip}
      `),
      this.prisma.$queryRaw<{ total: number }[]>(Prisma.sql`
        SELECT COUNT(*)::int AS total
        FROM "quotations" q
        JOIN "clients" c ON c.id = q."clientId"
        ${whereSql}
      `),
    ]);

    return {
      ids: idRows.map((row) => row.id),
      total: countRows[0]?.total ?? 0,
    };
  }

  private serializeQuotation<
    T extends {
      subtotal: DecimalLike;
      taxRate: DecimalLike;
      taxAmount: DecimalLike;
      totalAmount: DecimalLike;
      items?: {
        quantity: DecimalLike;
        unitPrice: DecimalLike;
        lineTotal: DecimalLike;
      }[];
    },
  >(quotation: T) {
    return {
      ...quotation,
      subtotal: decimalToNumber(quotation.subtotal),
      taxRate: decimalToNumber(quotation.taxRate),
      taxAmount: decimalToNumber(quotation.taxAmount),
      totalAmount: decimalToNumber(quotation.totalAmount),
      ...(quotation.items
        ? {
            items: quotation.items.map((item) => ({
              ...item,
              quantity: decimalToNumber(item.quantity),
              unitPrice: decimalToNumber(item.unitPrice),
              lineTotal: decimalToNumber(item.lineTotal),
            })),
          }
        : {}),
    };
  }

  private async generateQuotationCode(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `QT-${year}-`;

    const latest = await this.prisma.quotation.findFirst({
      where: { quotationCode: { startsWith: prefix } },
      orderBy: { quotationCode: 'desc' },
      select: { quotationCode: true },
    });

    let nextSeq = 1;
    if (latest) {
      const parsed = Number.parseInt(latest.quotationCode.slice(prefix.length), 10);
      if (Number.isFinite(parsed) && parsed >= 0) {
        nextSeq = parsed + 1;
      }
    }

    return `${prefix}${String(nextSeq).padStart(3, '0')}`;
  }
}
