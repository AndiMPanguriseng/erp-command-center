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
import { decimalToNumber, LIST_PAGE_SIZE_DEFAULT, toPrismaDecimal, } from '../../common/index.js';
import { Prisma } from '../../generated/prisma/client.js';
import { QuotationStatus, Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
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
    contract: {
        select: {
            id: true,
            contractNumber: true,
            status: true,
        },
    },
};
const LIST_LIMIT = 200;
const ALLOWED_TRANSITIONS = {
    [QuotationStatus.DRAFT]: [QuotationStatus.SENT],
    [QuotationStatus.SENT]: [QuotationStatus.NEGOTIATION, QuotationStatus.LOST],
    [QuotationStatus.NEGOTIATION]: [QuotationStatus.LOST],
    [QuotationStatus.WON]: [],
    [QuotationStatus.LOST]: [],
};
let QuotationsService = class QuotationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(query, currentUser) {
        const where = {
            ...(query.status ? { status: query.status } : {}),
            ...(query.clientId ? { clientId: query.clientId } : {}),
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
        const { ids, total } = await this.findPaginatedIds(query, currentUser, page, limit);
        const rows = await this.prisma.quotation.findMany({
            where: { id: { in: ids } },
            include: QUOTATION_INCLUDE,
        });
        const byId = new Map(rows.map((row) => [row.id, row]));
        const data = ids
            .map((id) => byId.get(id))
            .filter((row) => Boolean(row))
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
    async findOne(id, currentUser) {
        const quotation = await this.prisma.quotation.findFirst({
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
    async create(dto, currentUser) {
        const client = await this.prisma.client.findUnique({
            where: { id: dto.clientId },
            select: { id: true, assignedSalesId: true },
        });
        if (!client ||
            (currentUser.role === Role.SALES &&
                client.assignedSalesId !== currentUser.id)) {
            throw new NotFoundException('Klien tidak ditemukan');
        }
        const quotationCode = await this.generateQuotationCode();
        const created = await this.prisma.quotation.create({
            data: {
                quotationCode,
                clientId: dto.clientId,
                salesId: currentUser.id,
                title: dto.title.trim(),
                scopeOfWork: dto.scopeOfWork.trim(),
                totalAmount: toPrismaDecimal(dto.totalAmount),
                status: QuotationStatus.DRAFT,
                validUntil: dto.validUntil ? new Date(dto.validUntil) : null,
            },
            include: QUOTATION_INCLUDE,
        });
        return this.serializeQuotation(created);
    }
    async updateStatus(id, dto, currentUser) {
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
            if (!existing ||
                (currentUser.role === Role.SALES && existing.salesId !== currentUser.id)) {
                throw new NotFoundException('Penawaran tidak ditemukan');
            }
            const allowedNext = ALLOWED_TRANSITIONS[existing.status];
            if (!allowedNext.includes(dto.status)) {
                throw new BadRequestException(`Status ${existing.status} tidak dapat diubah menjadi ${dto.status}`);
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
    async findPaginatedIds(query, currentUser, page, limit) {
        const conditions = [];
        if (query.status) {
            conditions.push(Prisma.sql `q.status::text = ${query.status}`);
        }
        if (query.clientId) {
            conditions.push(Prisma.sql `q."clientId" = ${query.clientId}`);
        }
        if (currentUser.role === Role.SALES) {
            conditions.push(Prisma.sql `q."salesId" = ${currentUser.id}`);
        }
        const search = query.search?.trim();
        if (search) {
            const pattern = `%${search}%`;
            conditions.push(Prisma.sql `(q."quotationCode" ILIKE ${pattern} OR q.title ILIKE ${pattern} OR c."companyName" ILIKE ${pattern})`);
        }
        const whereSql = conditions.length > 0
            ? Prisma.sql `WHERE ${Prisma.join(conditions, ' AND ')}`
            : Prisma.empty;
        const skip = (page - 1) * limit;
        const [idRows, countRows] = await Promise.all([
            this.prisma.$queryRaw(Prisma.sql `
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
            this.prisma.$queryRaw(Prisma.sql `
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
    serializeQuotation(quotation) {
        return {
            ...quotation,
            totalAmount: decimalToNumber(quotation.totalAmount),
        };
    }
    async generateQuotationCode() {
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
};
QuotationsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], QuotationsService);
export { QuotationsService };
