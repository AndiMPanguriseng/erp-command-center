import 'reflect-metadata';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { ROLES_KEY, type AuthenticatedUser } from '../../common/index.js';
import { Prisma } from '../../generated/prisma/client.js';
import {
  InvoiceStatus,
  ProjectStatus,
  Role,
} from '../../generated/prisma/enums.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { FinanceService } from './finance.service.js';
import { InvoicesController } from './invoices.controller.js';

const FINANCE_USER: AuthenticatedUser = {
  id: '70000000-0000-4000-8000-000000000007',
  email: 'finance@karyaops.id',
  fullName: 'Finance Staff',
  role: Role.FINANCE,
  isActive: true,
};

const PROJECT_ID = '80000000-0000-4000-8000-000000000008';

function createMockPrisma() {
  const tx = {
    $queryRaw: vi.fn(),
    project: {
      findUnique: vi.fn(),
    },
    invoice: {
      findFirst: vi.fn(),
      create: vi.fn(),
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

describe('FinanceService & InvoicesController', () => {
  describe('RBAC metadata', () => {
    it('restricts POST /invoices to Role.FINANCE', () => {
      expect(
        Reflect.getMetadata(ROLES_KEY, InvoicesController.prototype.create),
      ).toEqual([Role.FINANCE]);
    });
  });

  describe('createInvoice', () => {
    it('locks project row and creates invoice when total <= contractValue', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new FinanceService(prisma);

      tx.$queryRaw.mockResolvedValue([{ id: PROJECT_ID }]);
      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        status: ProjectStatus.IN_PROGRESS,
        contractValue: new Prisma.Decimal('100000000.00'),
        contract: { quotation: { taxRate: new Prisma.Decimal('11.00') } },
        invoices: [{ amount: new Prisma.Decimal('60000000.00') }],
      });
      tx.invoice.findFirst.mockResolvedValue({
        invoiceNumber: 'INV-2026-001',
      });
      tx.invoice.create.mockImplementation(async ({ data }: any) => ({
        id: 'inv-2',
        invoiceNumber: data.invoiceNumber,
        projectId: data.projectId,
        termLabel: data.termLabel,
        subtotal: data.subtotal,
        taxRate: data.taxRate,
        taxAmount: data.taxAmount,
        amount: data.amount,
        dueDate: data.dueDate,
        status: InvoiceStatus.UNPAID,
        project: {
          id: PROJECT_ID,
          projectCode: 'SPK-2026-001',
          title: 'Proyek A',
          status: ProjectStatus.IN_PROGRESS,
          client: {
            id: 'client-1',
            companyName: 'PT ABC',
            contactPerson: 'Budi',
            phone: '08123',
            email: 'budi@abc.id',
            address: 'Jl. Raya 1',
          },
        },
        payments: [],
      }));
      tx.auditLog.create.mockResolvedValue({});

      const result = await service.createInvoice(
        {
          projectId: PROJECT_ID,
          termLabel: 'Pelunasan Sisa',
          amount: 40000000,
          dueDate: '2026-06-01',
        },
        FINANCE_USER,
      );

      expect(tx.$queryRaw).toHaveBeenCalledTimes(1);
      expect(tx.invoice.create).toHaveBeenCalledWith(
        expect.objectContaining({
          include: expect.objectContaining({
            project: expect.objectContaining({
              select: expect.objectContaining({
                client: expect.objectContaining({
                  select: expect.objectContaining({
                    phone: true,
                    email: true,
                    address: true,
                  }),
                }),
              }),
            }),
          }),
        }),
      );
      expect(result.amount).toBe(40000000);
      expect(result.termLabel).toBe('Pelunasan Sisa');
      expect(result.taxRate).toBe(11);
      expect(result.subtotal + result.taxAmount).toBe(40000000);
      expect(result.project.client.phone).toBe('08123');
      expect(result.project.client.email).toBe('budi@abc.id');
      expect(result.project.client.address).toBe('Jl. Raya 1');
    });

    it('throws BadRequestException when existingTotal + amount exceeds contractValue', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new FinanceService(prisma);

      tx.$queryRaw.mockResolvedValue([{ id: PROJECT_ID }]);
      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        status: ProjectStatus.IN_PROGRESS,
        contractValue: new Prisma.Decimal('100000000.00'),
        invoices: [
          { amount: new Prisma.Decimal('60000000.00') },
          { amount: new Prisma.Decimal('30000000.00') },
        ],
      });

      await expect(
        service.createInvoice(
          {
            projectId: PROJECT_ID,
            amount: 10000000.01,
            dueDate: '2026-06-01',
          },
          FINANCE_USER,
        ),
      ).rejects.toThrow(
        new BadRequestException(
          'Total tagihan melebihi nilai kontrak proyek',
        ),
      );
      expect(tx.invoice.create).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when project row is not found', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new FinanceService(prisma);

      tx.$queryRaw.mockResolvedValue([]);

      await expect(
        service.createInvoice(
          {
            projectId: PROJECT_ID,
            amount: 10000000,
            dueDate: '2026-06-01',
          },
          FINANCE_USER,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException for PENDING_APPROVAL or CANCELLED project', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new FinanceService(prisma);

      tx.$queryRaw.mockResolvedValue([{ id: PROJECT_ID }]);
      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        status: ProjectStatus.CANCELLED,
        contractValue: new Prisma.Decimal('100000000.00'),
        invoices: [],
      });

      await expect(
        service.createInvoice(
          {
            projectId: PROJECT_ID,
            amount: 10000000,
            dueDate: '2026-06-01',
          },
          FINANCE_USER,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
