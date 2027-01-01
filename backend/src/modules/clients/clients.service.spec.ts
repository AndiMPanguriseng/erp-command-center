import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthenticatedUser } from '../../common/index.js';
import { ClientType, Role } from '../../generated/prisma/enums.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { ClientsService } from './clients.service.js';

describe('ClientsService', () => {
  let clientsService: ClientsService;
  let prismaMock: {
    client: {
      findMany: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
    };
    user: {
      findUnique: ReturnType<typeof vi.fn>;
    };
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
      client: {
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockResolvedValue({ id: 'client-1' }),
      },
      user: {
        findUnique: vi.fn(),
      },
    };
    clientsService = new ClientsService(prismaMock as unknown as PrismaService);
  });

  it('lists all clients for OWNER without type filter and projects assignedSales without password', async () => {
    await clientsService.findAll({}, ownerUser);

    expect(prismaMock.client.findMany).toHaveBeenCalledWith({
      where: {},
      include: {
        assignedSales: {
          select: { id: true, fullName: true, email: true, role: true },
        },
        _count: {
          select: { quotations: true, contracts: true, projects: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  });

  it('filters clients by type when type query param is provided', async () => {
    await clientsService.findAll({ type: ClientType.RETAINER }, ownerUser);

    expect(prismaMock.client.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { type: ClientType.RETAINER },
      }),
    );
  });

  it('restricts SALES list to clients assigned to the caller', async () => {
    await clientsService.findAll({}, salesUser);

    expect(prismaMock.client.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { assignedSalesId: salesUser.id },
      }),
    );
  });

  it('blocks SALES from creating RETAINER clients', async () => {
    await expect(
      clientsService.create(
        {
          companyName: 'PT Retainer',
          contactPerson: 'Rina',
          phone: '08123',
          type: ClientType.RETAINER,
        },
        salesUser,
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('forces assignedSalesId to currentUser.id when created by SALES', async () => {
    await clientsService.create(
      {
        companyName: ' PT Maju Jaya ',
        contactPerson: ' Budi ',
        phone: ' 08123456789 ',
        email: ' INFO@MAJUJAYA.CO.ID ',
        address: ' Jl. Sudirman No. 1 ',
        assignedSalesId: 'another-sales-id',
      },
      salesUser,
    );

    expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
    expect(prismaMock.client.create).toHaveBeenCalledWith({
      data: {
        companyName: 'PT Maju Jaya',
        contactPerson: 'Budi',
        phone: '08123456789',
        email: 'info@majujaya.co.id',
        address: 'Jl. Sudirman No. 1',
        type: ClientType.NEW_LEAD,
        assignedSalesId: salesUser.id,
      },
      include: {
        assignedSales: {
          select: { id: true, fullName: true, email: true, role: true },
        },
      },
    });
  });

  it('allows OWNER to assign client to a valid active SALES user', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'user-sales-2',
      role: Role.SALES,
      isActive: true,
    });

    await clientsService.create(
      {
        companyName: 'PT Nusantara',
        contactPerson: 'Siti',
        phone: '0811111111',
        type: ClientType.RETAINER,
        assignedSalesId: 'user-sales-2',
      },
      ownerUser,
    );

    expect(prismaMock.client.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          type: ClientType.RETAINER,
          assignedSalesId: 'user-sales-2',
        }),
      }),
    );
  });

  it('falls back to ownerUser.id when OWNER omits assignedSalesId', async () => {
    await clientsService.create(
      {
        companyName: 'PT Mandiri',
        contactPerson: 'Andi',
        phone: '0822222222',
      },
      ownerUser,
    );

    expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
    expect(prismaMock.client.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          assignedSalesId: ownerUser.id,
        }),
      }),
    );
  });

  it('throws NotFoundException when OWNER assigns non-existent user', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(
      clientsService.create(
        {
          companyName: 'PT Test',
          contactPerson: 'Test',
          phone: '08123',
          assignedSalesId: 'missing-id',
        },
        ownerUser,
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws BadRequestException when OWNER assigns non-sales role', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'field-1',
      role: Role.FIELD_STAFF,
      isActive: true,
    });

    await expect(
      clientsService.create(
        {
          companyName: 'PT Test',
          contactPerson: 'Test',
          phone: '08123',
          assignedSalesId: 'field-1',
        },
        ownerUser,
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
