import 'reflect-metadata';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { vi } from 'vitest';
import { ROLES_KEY, type AuthenticatedUser } from '../../common/index.js';
import { Prisma } from '../../generated/prisma/client.js';
import {
  ClientType,
  ContractStatus,
  QuotationStatus,
  Role,
} from '../../generated/prisma/enums.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { ContractsController } from './contracts.controller.js';
import { ContractsService } from './contracts.service.js';
import { ResubmitContractDto } from './dto/resubmit-contract.dto.js';

const SALES_USER: AuthenticatedUser = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'sales@karyaops.id',
  fullName: 'Sales One',
  role: Role.SALES,
  isActive: true,
};

const OTHER_SALES_ID = '22222222-2222-4222-8222-222222222222';
const CONTRACT_ID = '33333333-3333-4333-8333-333333333333';
const CLIENT_ID = '44444444-4444-4444-8444-444444444444';

function buildContractRecord(overrides: Record<string, unknown> = {}) {
  return {
    id: CONTRACT_ID,
    contractNumber: 'CTR-2026-001',
    quotationId: '55555555-5555-4555-8555-555555555555',
    clientId: CLIENT_ID,
    termsAndCond: 'Syarat revisi kontrak proyek',
    totalValue: new Prisma.Decimal('150000000.00'),
    status: ContractStatus.PENDING_APPROVAL,
    approvedById: null,
    approvedAt: null,
    signedDocUrl: null,
    rejectionReason: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    quotation: {
      id: '55555555-5555-4555-8555-555555555555',
      quotationCode: 'QT-2026-001',
      title: 'Pembangunan Gudang',
      scopeOfWork: 'Sipil',
      totalAmount: new Prisma.Decimal('150000000.00'),
      status: QuotationStatus.WON,
      sales: {
        id: SALES_USER.id,
        fullName: SALES_USER.fullName,
        email: SALES_USER.email,
        role: Role.SALES,
      },
    },
    client: {
      id: CLIENT_ID,
      companyName: 'PT Karya Jaya',
      contactPerson: 'Budi',
      phone: '08123456789',
      email: 'budi@karyajaya.id',
      address: 'Jl. Merdeka 1',
      type: ClientType.ONE_TIME,
    },
    approvedBy: null,
    ...overrides,
  };
}

function createMockPrisma() {
  const tx = {
    contract: {
      findUnique: vi.fn(),
      updateMany: vi.fn(),
      findUniqueOrThrow: vi.fn(),
    },
    client: {
      updateMany: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
  };

  const prisma = {
    $transaction: vi.fn((cb: (client: typeof tx) => Promise<unknown>) =>
      cb(tx),
    ),
  };

  return { prisma: prisma as unknown as PrismaService, tx };
}

describe('ContractsService & ContractsController', () => {
  describe('RBAC metadata', () => {
    it('restricts PATCH /contracts/:id/resubmit to Role.SALES', () => {
      const roles = Reflect.getMetadata(
        ROLES_KEY,
        ContractsController.prototype.resubmit,
      );
      expect(roles).toEqual([Role.SALES]);
    });
  });

  describe('ResubmitContractDto validation', () => {
    it('accepts valid optional fields', async () => {
      const dto = plainToInstance(ResubmitContractDto, {
        termsAndCond: 'Syarat pembayaran termin 30/40/30',
        totalValue: 125000000,
      });
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('rejects too-short termsAndCond and totalValue < 1', async () => {
      const dto = plainToInstance(ResubmitContractDto, {
        termsAndCond: 'abc',
        totalValue: 0,
      });
      const errors = await validate(dto);
      expect(errors.map((e) => e.property).sort()).toEqual([
        'termsAndCond',
        'totalValue',
      ]);
    });
  });

  describe('resubmit', () => {
    it('resubmits own REJECTED contract, resets approval fields, and writes AuditLog', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ContractsService(prisma);

      tx.contract.findUnique.mockResolvedValue({
        id: CONTRACT_ID,
        status: ContractStatus.REJECTED,
        contractNumber: 'CTR-2026-001',
        termsAndCond: 'Old terms',
        totalValue: new Prisma.Decimal('100000000.00'),
        rejectionReason: 'Nilai terlalu rendah',
        quotation: { salesId: SALES_USER.id },
      });
      tx.contract.updateMany.mockResolvedValue({ count: 1 });
      tx.contract.findUniqueOrThrow.mockResolvedValue(buildContractRecord());
      tx.auditLog.create.mockResolvedValue({});

      const result = await service.resubmit(
        CONTRACT_ID,
        {
          termsAndCond: 'Syarat revisi kontrak proyek',
          totalValue: 150000000,
        },
        SALES_USER,
      );

      expect(tx.contract.updateMany).toHaveBeenCalledWith({
        where: { id: CONTRACT_ID, status: ContractStatus.REJECTED },
        data: {
          status: ContractStatus.PENDING_APPROVAL,
          rejectionReason: null,
          approvedById: null,
          approvedAt: null,
          termsAndCond: 'Syarat revisi kontrak proyek',
          totalValue: new Prisma.Decimal('150000000.00'),
        },
      });
      expect(tx.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: SALES_USER.id,
            entityName: 'Contract',
            entityId: CONTRACT_ID,
            action: 'RESUBMIT_CONTRACT',
          }),
        }),
      );
      expect(result.status).toBe(ContractStatus.PENDING_APPROVAL);
      expect(result.totalValue).toBe(150000000);
    });

    it('throws NotFoundException when SALES tries to resubmit another sales contract (IDOR)', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ContractsService(prisma);

      tx.contract.findUnique.mockResolvedValue({
        id: CONTRACT_ID,
        status: ContractStatus.REJECTED,
        contractNumber: 'CTR-2026-001',
        termsAndCond: 'Old terms',
        totalValue: new Prisma.Decimal('100000000.00'),
        rejectionReason: 'Revisi',
        quotation: { salesId: OTHER_SALES_ID },
      });

      await expect(
        service.resubmit(CONTRACT_ID, {}, SALES_USER),
      ).rejects.toThrow(NotFoundException);
      expect(tx.contract.updateMany).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when contract status is not REJECTED', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ContractsService(prisma);

      tx.contract.findUnique.mockResolvedValue({
        id: CONTRACT_ID,
        status: ContractStatus.APPROVED,
        contractNumber: 'CTR-2026-001',
        termsAndCond: 'Old terms',
        totalValue: new Prisma.Decimal('100000000.00'),
        rejectionReason: null,
        quotation: { salesId: SALES_USER.id },
      });

      await expect(
        service.resubmit(CONTRACT_ID, {}, SALES_USER),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when trimmed termsAndCond is shorter than 5 chars', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ContractsService(prisma);

      tx.contract.findUnique.mockResolvedValue({
        id: CONTRACT_ID,
        status: ContractStatus.REJECTED,
        contractNumber: 'CTR-2026-001',
        termsAndCond: 'Old terms',
        totalValue: new Prisma.Decimal('100000000.00'),
        rejectionReason: 'Revisi',
        quotation: { salesId: SALES_USER.id },
      });

      await expect(
        service.resubmit(CONTRACT_ID, { termsAndCond: '   ab   ' }, SALES_USER),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('uploadSigned', () => {
    it('upgrades NEW_LEAD client to ONE_TIME in the same transaction', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ContractsService(prisma);

      tx.contract.findUnique.mockResolvedValue({
        id: CONTRACT_ID,
        status: ContractStatus.APPROVED,
        signedDocUrl: null,
        contractNumber: 'CTR-2026-001',
        clientId: CLIENT_ID,
        client: { id: CLIENT_ID, type: ClientType.NEW_LEAD },
        quotation: { salesId: SALES_USER.id },
      });
      tx.contract.updateMany.mockResolvedValue({ count: 1 });
      tx.client.updateMany.mockResolvedValue({ count: 1 });
      tx.contract.findUniqueOrThrow.mockResolvedValue(
        buildContractRecord({
          status: ContractStatus.SIGNED,
          signedDocUrl: 'contracts/signed-1.pdf',
        }),
      );
      tx.auditLog.create.mockResolvedValue({});

      const result = await service.uploadSigned(
        CONTRACT_ID,
        { signedDocUrl: 'contracts/signed-1.pdf' },
        SALES_USER,
      );

      expect(tx.client.updateMany).toHaveBeenCalledWith({
        where: { id: CLIENT_ID, type: ClientType.NEW_LEAD },
        data: { type: ClientType.ONE_TIME },
      });
      expect(result.status).toBe(ContractStatus.SIGNED);
      expect(result.client.type).toBe(ClientType.ONE_TIME);
    });

    it('does not downgrade RETAINER client when contract is signed', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ContractsService(prisma);

      tx.contract.findUnique.mockResolvedValue({
        id: CONTRACT_ID,
        status: ContractStatus.APPROVED,
        signedDocUrl: null,
        contractNumber: 'CTR-2026-001',
        clientId: CLIENT_ID,
        client: { id: CLIENT_ID, type: ClientType.RETAINER },
        quotation: { salesId: SALES_USER.id },
      });
      tx.contract.updateMany.mockResolvedValue({ count: 1 });
      tx.contract.findUniqueOrThrow.mockResolvedValue(
        buildContractRecord({
          status: ContractStatus.SIGNED,
          signedDocUrl: 'contracts/signed-2.pdf',
          client: {
            id: CLIENT_ID,
            companyName: 'PT Retainer',
            contactPerson: 'Siti',
            phone: '0812',
            email: null,
            address: null,
            type: ClientType.RETAINER,
          },
        }),
      );
      tx.auditLog.create.mockResolvedValue({});

      const result = await service.uploadSigned(
        CONTRACT_ID,
        { signedDocUrl: 'contracts/signed-2.pdf' },
        SALES_USER,
      );

      expect(tx.client.updateMany).not.toHaveBeenCalled();
      expect(result.client.type).toBe(ClientType.RETAINER);
    });
  });
});
