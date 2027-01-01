import { BadRequestException, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthenticatedUser } from '../../common/index.js';
import { Prisma } from '../../generated/prisma/client.js';
import { QuotationStatus, Role } from '../../generated/prisma/enums.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { CreateQuotationDto } from './dto/create-quotation.dto.js';
import { UpdateQuotationStatusDto } from './dto/update-quotation-status.dto.js';
import { QuotationsService } from './quotations.service.js';

describe('QuotationsService', () => {
  let quotationsService: QuotationsService;
  let prismaMock: {
    quotation: {
      findMany: ReturnType<typeof vi.fn>;
      findFirst: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
    };
    client: {
      findUnique: ReturnType<typeof vi.fn>;
    };
    auditLog: {
      create: ReturnType<typeof vi.fn>;
    };
    $transaction: ReturnType<typeof vi.fn>;
  };

  const salesUser: AuthenticatedUser = {
    id: 'user-sales-1',
    email: 'sales@karyaops.id',
    fullName: 'Rina Wulandari',
    role: Role.SALES,
    isActive: true,
  };

  const ownerUser: AuthenticatedUser = {
    id: 'user-owner-1',
    email: 'owner@karyaops.id',
    fullName: 'Budi Santoso',
    role: Role.OWNER,
    isActive: true,
  };

  beforeEach(() => {
    prismaMock = {
      quotation: {
        findMany: vi.fn().mockResolvedValue([]),
        findFirst: vi.fn().mockResolvedValue(null),
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      client: {
        findUnique: vi.fn(),
      },
      auditLog: {
        create: vi.fn().mockResolvedValue({ id: 'audit-1' }),
      },
      $transaction: vi.fn((cb: (tx: typeof prismaMock) => Promise<unknown>) =>
        cb(prismaMock),
      ),
    };
    quotationsService = new QuotationsService(
      prismaMock as unknown as PrismaService,
    );
  });

  it('lists quotations including client and sales and converts Decimal totalAmount to number', async () => {
    prismaMock.quotation.findMany.mockResolvedValue([
      {
        id: 'qt-1',
        quotationCode: 'QT-2026-001',
        totalAmount: new Prisma.Decimal('850000000.50'),
        status: QuotationStatus.SENT,
        client: { id: 'client-1', companyName: 'PT Celebes' },
        sales: {
          id: 'user-sales-1',
          fullName: 'Rina Wulandari',
          email: 'sales@karyaops.id',
          role: Role.SALES,
        },
        contract: null,
      },
    ]);

    const result = await quotationsService.findAll(
      {
        status: QuotationStatus.SENT,
      },
      ownerUser,
    );

    expect(prismaMock.quotation.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: QuotationStatus.SENT },
      }),
    );
    expect(Array.isArray(result)).toBe(true);
    if (!Array.isArray(result)) {
      throw new Error('Expected plain array response when pagination is omitted');
    }
    expect(result[0].totalAmount).toBe(850000000.5);
    expect(typeof result[0].totalAmount).toBe('number');
  });

  it('auto-generates QT-YYYY-001 when no quotation exists for the current year', async () => {
    const year = new Date().getFullYear();
    prismaMock.client.findUnique.mockResolvedValue({
      id: 'client-1',
      assignedSalesId: salesUser.id,
    });
    prismaMock.quotation.findFirst.mockResolvedValue(null);
    prismaMock.quotation.create.mockResolvedValue({
      id: 'qt-1',
      quotationCode: `QT-${year}-001`,
      totalAmount: new Prisma.Decimal('150000000.00'),
      status: QuotationStatus.DRAFT,
    });

    const result = await quotationsService.create(
      {
        clientId: 'client-1',
        title: 'Renovasi Kantor',
        scopeOfWork: 'Pekerjaan interior',
        totalAmount: 150000000,
      },
      salesUser,
    );

    expect(prismaMock.quotation.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          quotationCode: `QT-${year}-001`,
          salesId: salesUser.id,
          status: QuotationStatus.DRAFT,
        }),
      }),
    );
    expect(result.totalAmount).toBe(150000000);
  });

  it('increments quotationCode from latest existing code', async () => {
    const year = new Date().getFullYear();
    prismaMock.client.findUnique.mockResolvedValue({
      id: 'client-1',
      assignedSalesId: salesUser.id,
    });
    prismaMock.quotation.findFirst.mockResolvedValue({
      quotationCode: `QT-${year}-008`,
    });
    prismaMock.quotation.create.mockResolvedValue({
      id: 'qt-9',
      quotationCode: `QT-${year}-009`,
      totalAmount: new Prisma.Decimal('50000000.00'),
      status: QuotationStatus.DRAFT,
    });

    await quotationsService.create(
      {
        clientId: 'client-1',
        title: 'Ekspansi',
        scopeOfWork: 'Sipil',
        totalAmount: 50000000,
      },
      salesUser,
    );

    expect(prismaMock.quotation.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          quotationCode: `QT-${year}-009`,
        }),
      }),
    );
  });

  it('throws NotFoundException when creating quotation for unknown client', async () => {
    prismaMock.client.findUnique.mockResolvedValue(null);

    await expect(
      quotationsService.create(
        {
          clientId: 'missing-client',
          title: 'Renovasi',
          scopeOfWork: 'Sipil',
          totalAmount: 100000,
        },
        salesUser,
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('updates quotation status and serializes totalAmount', async () => {
    prismaMock.quotation.findUnique.mockResolvedValue({
      id: 'qt-1',
      quotationCode: 'QT-2026-001',
      status: QuotationStatus.SENT,
      salesId: salesUser.id,
    });
    prismaMock.quotation.update.mockResolvedValue({
      id: 'qt-1',
      quotationCode: 'QT-2026-001',
      status: QuotationStatus.NEGOTIATION,
      totalAmount: new Prisma.Decimal('200000000.00'),
    });

    const result = await quotationsService.updateStatus(
      'qt-1',
      {
        status: QuotationStatus.NEGOTIATION,
      },
      ownerUser,
    );

    expect(result.status).toBe(QuotationStatus.NEGOTIATION);
    expect(result.totalAmount).toBe(200000000);
  });

  it('rejects status update when quotation is already WON', async () => {
    prismaMock.quotation.findUnique.mockResolvedValue({
      id: 'qt-1',
      quotationCode: 'QT-2026-001',
      status: QuotationStatus.WON,
      salesId: salesUser.id,
    });

    await expect(
      quotationsService.updateStatus(
        'qt-1',
        { status: QuotationStatus.LOST },
        ownerUser,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('validates DTOs: UpdateQuotationStatusDto rejects WON and CreateQuotationDto rejects non-positive totalAmount', async () => {
    const invalidStatusDto = plainToInstance(UpdateQuotationStatusDto, {
      status: QuotationStatus.WON,
    });
    const statusErrors = await validate(invalidStatusDto);
    expect(statusErrors.length).toBeGreaterThan(0);

    const invalidCreateDto = plainToInstance(CreateQuotationDto, {
      clientId: '11111111-1111-4111-8111-111111111111',
      title: 'Test',
      scopeOfWork: 'Scope',
      totalAmount: 0,
    });
    const createErrors = await validate(invalidCreateDto);
    expect(createErrors.length).toBeGreaterThan(0);
  });
});
