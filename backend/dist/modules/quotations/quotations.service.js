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
let QuotationsService = class QuotationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(query, currentUser) {
        const quotations = await this.prisma.quotation.findMany({
            where: {
                ...(query.status ? { status: query.status } : {}),
                ...(query.clientId ? { clientId: query.clientId } : {}),
                ...(currentUser.role === Role.SALES
                    ? { salesId: currentUser.id }
                    : {}),
            },
            include: QUOTATION_INCLUDE,
            orderBy: { createdAt: 'desc' },
            take: 200,
        });
        return quotations.map((quotation) => this.serializeQuotation(quotation));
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
        const existing = await this.prisma.quotation.findUnique({
            where: { id },
            select: { id: true, status: true, salesId: true },
        });
        if (!existing ||
            (currentUser.role === Role.SALES && existing.salesId !== currentUser.id)) {
            throw new NotFoundException('Penawaran tidak ditemukan');
        }
        if (existing.status === QuotationStatus.WON) {
            throw new BadRequestException('Penawaran yang sudah WON tidak dapat diubah statusnya');
        }
        const updated = await this.prisma.quotation.update({
            where: { id },
            data: { status: dto.status },
            include: QUOTATION_INCLUDE,
        });
        return this.serializeQuotation(updated);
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
