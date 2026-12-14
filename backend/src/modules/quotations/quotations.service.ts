import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  decimalToNumber,
  toPrismaDecimal,
  type AuthenticatedUser,
  type DecimalLike,
} from '../../common/index.js';
import { QuotationStatus } from '../../generated/prisma/enums.js';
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
  contract: {
    select: {
      id: true,
      contractNumber: true,
      status: true,
    },
  },
} as const;

@Injectable()
export class QuotationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: GetQuotationsQueryDto) {
    const quotations = await this.prisma.quotation.findMany({
      where: {
        ...(query.status ? { status: query.status } : {}),
        ...(query.clientId ? { clientId: query.clientId } : {}),
      },
      include: QUOTATION_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });

    return quotations.map((quotation) => this.serializeQuotation(quotation));
  }

  async create(dto: CreateQuotationDto, currentUser: AuthenticatedUser) {
    const client = await this.prisma.client.findUnique({
      where: { id: dto.clientId },
      select: { id: true },
    });

    if (!client) {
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

  async updateStatus(id: string, dto: UpdateQuotationStatusDto) {
    const existing = await this.prisma.quotation.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!existing) {
      throw new NotFoundException('Penawaran tidak ditemukan');
    }

    if (existing.status === QuotationStatus.WON) {
      throw new BadRequestException(
        'Penawaran yang sudah WON tidak dapat diubah statusnya',
      );
    }

    const updated = await this.prisma.quotation.update({
      where: { id },
      data: { status: dto.status },
      include: QUOTATION_INCLUDE,
    });

    return this.serializeQuotation(updated);
  }

  private serializeQuotation<T extends { totalAmount: DecimalLike }>(
    quotation: T,
  ) {
    return {
      ...quotation,
      totalAmount: decimalToNumber(quotation.totalAmount),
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
