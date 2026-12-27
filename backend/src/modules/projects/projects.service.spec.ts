import 'reflect-metadata';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { vi } from 'vitest';
import { ROLES_KEY, type AuthenticatedUser } from '../../common/index.js';
import { Prisma } from '../../generated/prisma/client.js';
import {
  ClientType,
  ProjectStatus,
  Role,
  ServiceType,
} from '../../generated/prisma/enums.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { RejectSpkDto } from './dto/reject-spk.dto.js';
import { ResubmitSpkDto } from './dto/resubmit-spk.dto.js';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';

const OWNER_USER: AuthenticatedUser = {
  id: '10000000-0000-4000-8000-000000000001',
  email: 'owner@karyaops.id',
  fullName: 'Owner',
  role: Role.OWNER,
  isActive: true,
};

const SALES_USER: AuthenticatedUser = {
  id: '20000000-0000-4000-8000-000000000002',
  email: 'sales@karyaops.id',
  fullName: 'Sales One',
  role: Role.SALES,
  isActive: true,
};

const OTHER_SALES_ID = '20000000-0000-4000-8000-000000000099';

const FIELD_USER: AuthenticatedUser = {
  id: '30000000-0000-4000-8000-000000000003',
  email: 'field@karyaops.id',
  fullName: 'Field Lead',
  role: Role.FIELD_STAFF,
  isActive: true,
};

const PROJECT_ID = '40000000-0000-4000-8000-000000000004';
const CLIENT_ID = '50000000-0000-4000-8000-000000000005';
const CONTRACT_ID = '60000000-0000-4000-8000-000000000006';

function buildProjectRecord(overrides: Record<string, unknown> = {}) {
  return {
    id: PROJECT_ID,
    projectCode: 'SPK-2026-001',
    clientId: CLIENT_ID,
    contractId: null,
    fieldLeadId: null,
    serviceType: ServiceType.INSTALLATION,
    title: 'Instalasi Chiller 250 TR',
    unitSummary: '2x Chiller 250 TR',
    contractValue: new Prisma.Decimal('200000000.00'),
    estimatedCost: new Prisma.Decimal('120000000.00'),
    progressPercent: 0,
    status: ProjectStatus.PENDING_APPROVAL,
    locationAddress: 'Jl. Sudirman',
    province: 'DKI Jakarta',
    city: 'Jakarta Selatan',
    latitude: -6.2,
    longitude: 106.8,
    startDate: null,
    deadline: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    client: {
      id: CLIENT_ID,
      companyName: 'PT Retainer',
      contactPerson: 'Andi',
      phone: '0812',
      email: 'andi@retainer.id',
      address: 'Jakarta',
      type: ClientType.RETAINER,
      assignedSalesId: SALES_USER.id,
      assignedSales: {
        id: SALES_USER.id,
        fullName: SALES_USER.fullName,
        email: SALES_USER.email,
        role: Role.SALES,
      },
    },
    contract: null,
    fieldLead: null,
    checklistItems: [],
    logs: [],
    expenses: [],
    invoices: [],
    ...overrides,
  };
}

function createMockPrisma() {
  const tx = {
    contract: { findUnique: vi.fn() },
    client: { findUnique: vi.fn() },
    user: { findUnique: vi.fn() },
    project: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    projectChecklistItem: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      createMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    projectLog: {
      create: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
  };

  const prisma = {
    project: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
    auditLog: {
      findMany: vi.fn(),
    },
    $transaction: vi.fn((cb: (client: typeof tx) => Promise<unknown>) =>
      cb(tx),
    ),
  };

  return { prisma: prisma as unknown as PrismaService, mock: prisma, tx };
}

describe('ProjectsService & ProjectsController', () => {
  describe('RBAC metadata', () => {
    it('restricts reject-spk to OWNER and resubmit-spk to SALES', () => {
      expect(
        Reflect.getMetadata(ROLES_KEY, ProjectsController.prototype.rejectSpk),
      ).toEqual([Role.OWNER]);
      expect(
        Reflect.getMetadata(
          ROLES_KEY,
          ProjectsController.prototype.resubmitSpk,
        ),
      ).toEqual([Role.SALES]);
    });
  });

  describe('DTO validation', () => {
    it('RejectSpkDto rejects reason shorter than 3 chars', async () => {
      const dto = plainToInstance(RejectSpkDto, { rejectionReason: 'no' });
      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('rejectionReason');
    });

    it('ResubmitSpkDto rejects invalid numeric fields', async () => {
      const dto = plainToInstance(ResubmitSpkDto, {
        contractValue: -10,
        estimatedCost: -5,
        latitude: 120,
      });
      const errors = await validate(dto);
      expect(errors.map((e) => e.property).sort()).toEqual([
        'contractValue',
        'estimatedCost',
        'latitude',
      ]);
    });
  });

  describe('rejectSpk', () => {
    it('cancels PENDING_APPROVAL SPK, logs REJECT_SPK, and returns rejectionReason', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        status: ProjectStatus.PENDING_APPROVAL,
      });
      tx.project.updateMany.mockResolvedValue({ count: 1 });
      tx.project.findUniqueOrThrow.mockResolvedValue(
        buildProjectRecord({ status: ProjectStatus.CANCELLED }),
      );
      tx.auditLog.create.mockResolvedValue({});

      const result = await service.rejectSpk(
        PROJECT_ID,
        { rejectionReason: 'Estimasi biaya terlalu tinggi' },
        OWNER_USER,
      );

      expect(tx.project.updateMany).toHaveBeenCalledWith({
        where: { id: PROJECT_ID, status: ProjectStatus.PENDING_APPROVAL },
        data: { status: ProjectStatus.CANCELLED },
      });
      expect(tx.auditLog.create).toHaveBeenCalledWith({
        data: {
          userId: OWNER_USER.id,
          entityName: 'Project',
          entityId: PROJECT_ID,
          action: 'REJECT_SPK',
          oldValue: { status: ProjectStatus.PENDING_APPROVAL },
          newValue: {
            status: ProjectStatus.CANCELLED,
            projectCode: 'SPK-2026-001',
            rejectionReason: 'Estimasi biaya terlalu tinggi',
          },
        },
      });
      expect(result.status).toBe(ProjectStatus.CANCELLED);
      expect(result.rejectionReason).toBe('Estimasi biaya terlalu tinggi');
    });

    it('throws BadRequestException if SPK is not PENDING_APPROVAL', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        status: ProjectStatus.APPROVED,
      });

      await expect(
        service.rejectSpk(
          PROJECT_ID,
          { rejectionReason: 'Sudah jalan' },
          OWNER_USER,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('resubmitSpk', () => {
    it('resubmits own CANCELLED retainer SPK and updates contractValue', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        status: ProjectStatus.CANCELLED,
        contractId: null,
        fieldLeadId: null,
        title: 'Old Title',
        contractValue: new Prisma.Decimal('200000000.00'),
        estimatedCost: new Prisma.Decimal('150000000.00'),
        client: { assignedSalesId: SALES_USER.id },
        contract: null,
        _count: { logs: 0, expenses: 0, invoices: 0 },
      });
      tx.project.updateMany.mockResolvedValue({ count: 1 });
      tx.project.findUniqueOrThrow.mockResolvedValue(
        buildProjectRecord({
          title: 'Revised Title',
          contractValue: new Prisma.Decimal('180000000.00'),
          estimatedCost: new Prisma.Decimal('100000000.00'),
          status: ProjectStatus.PENDING_APPROVAL,
        }),
      );
      tx.auditLog.create.mockResolvedValue({});

      const result = await service.resubmitSpk(
        PROJECT_ID,
        {
          title: 'Revised Title',
          contractValue: 180000000,
          estimatedCost: 100000000,
        },
        SALES_USER,
      );

      expect(tx.project.updateMany).toHaveBeenCalledWith({
        where: {
          id: PROJECT_ID,
          status: ProjectStatus.CANCELLED,
          fieldLeadId: null,
        },
        data: expect.objectContaining({
          status: ProjectStatus.PENDING_APPROVAL,
          title: 'Revised Title',
          contractValue: new Prisma.Decimal('180000000.00'),
          estimatedCost: new Prisma.Decimal('100000000.00'),
        }),
      });
      expect(tx.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            entityName: 'Project',
            action: 'RESUBMIT_SPK',
          }),
        }),
      );
      expect(result.rejectionReason).toBeNull();
    });

    it('preserves contract totalValue when contractId is present', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        status: ProjectStatus.CANCELLED,
        contractId: CONTRACT_ID,
        fieldLeadId: null,
        title: 'Old Title',
        contractValue: new Prisma.Decimal('250000000.00'),
        estimatedCost: new Prisma.Decimal('150000000.00'),
        client: { assignedSalesId: SALES_USER.id },
        contract: { totalValue: new Prisma.Decimal('250000000.00') },
        _count: { logs: 0, expenses: 0, invoices: 0 },
      });
      tx.project.updateMany.mockResolvedValue({ count: 1 });
      tx.project.findUniqueOrThrow.mockResolvedValue(
        buildProjectRecord({
          contractId: CONTRACT_ID,
          contractValue: new Prisma.Decimal('250000000.00'),
        }),
      );
      tx.auditLog.create.mockResolvedValue({});

      await service.resubmitSpk(
        PROJECT_ID,
        { contractValue: 999999999, estimatedCost: 110000000 },
        SALES_USER,
      );

      expect(tx.project.updateMany).toHaveBeenCalledWith({
        where: {
          id: PROJECT_ID,
          status: ProjectStatus.CANCELLED,
          fieldLeadId: null,
        },
        data: expect.objectContaining({
          contractValue: new Prisma.Decimal('250000000.00'),
          estimatedCost: new Prisma.Decimal('110000000.00'),
        }),
      });
    });

    it('throws NotFoundException when SALES tries to revise another sales project (IDOR)', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        status: ProjectStatus.CANCELLED,
        contractId: null,
        fieldLeadId: null,
        title: 'Other',
        contractValue: new Prisma.Decimal('100000000.00'),
        estimatedCost: new Prisma.Decimal('50000000.00'),
        client: { assignedSalesId: OTHER_SALES_ID },
        contract: null,
        _count: { logs: 0, expenses: 0, invoices: 0 },
      });

      await expect(
        service.resubmitSpk(PROJECT_ID, { title: 'Hijack' }, SALES_USER),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException when project already has fieldLeadId or logs/expenses/invoices', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.project.findUnique.mockResolvedValueOnce({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        status: ProjectStatus.CANCELLED,
        contractId: null,
        fieldLeadId: FIELD_USER.id,
        title: 'Has PIC',
        contractValue: new Prisma.Decimal('100000000.00'),
        estimatedCost: new Prisma.Decimal('50000000.00'),
        client: { assignedSalesId: SALES_USER.id },
        contract: null,
        _count: { logs: 0, expenses: 0, invoices: 0 },
      });

      await expect(
        service.resubmitSpk(PROJECT_ID, {}, SALES_USER),
      ).rejects.toThrow(BadRequestException);

      tx.project.findUnique.mockResolvedValueOnce({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        status: ProjectStatus.CANCELLED,
        contractId: null,
        fieldLeadId: null,
        title: 'Has Logs',
        contractValue: new Prisma.Decimal('100000000.00'),
        estimatedCost: new Prisma.Decimal('50000000.00'),
        client: { assignedSalesId: SALES_USER.id },
        contract: null,
        _count: { logs: 1, expenses: 0, invoices: 0 },
      });

      await expect(
        service.resubmitSpk(PROJECT_ID, {}, SALES_USER),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll & findOne rejectionReason and SALES visibility', () => {
    it('loads rejectionReason for CANCELLED projects in a single batch query', async () => {
      const { prisma, mock } = createMockPrisma();
      const service = new ProjectsService(prisma);

      const cancelledId = '40000000-0000-4000-8000-000000000010';
      const activeId = '40000000-0000-4000-8000-000000000011';

      mock.project.findMany.mockResolvedValue([
        buildProjectRecord({
          id: cancelledId,
          status: ProjectStatus.CANCELLED,
        }),
        buildProjectRecord({
          id: activeId,
          status: ProjectStatus.IN_PROGRESS,
        }),
      ]);
      mock.auditLog.findMany.mockResolvedValue([
        {
          entityId: cancelledId,
          newValue: { rejectionReason: 'Alasan terbaru' },
        },
        {
          entityId: cancelledId,
          newValue: { rejectionReason: 'Alasan lama' },
        },
      ]);

      const result = await service.findAll({}, OWNER_USER);

      expect(mock.auditLog.findMany).toHaveBeenCalledTimes(1);
      expect(mock.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            entityName: 'Project',
            action: 'REJECT_SPK',
            entityId: { in: [cancelledId] },
          },
        }),
      );
      expect(result[0].rejectionReason).toBe('Alasan terbaru');
      expect(result[1].rejectionReason).toBeNull();
    });

    it('shows estimatedCost to SALES on PENDING_APPROVAL/CANCELLED, hides it on APPROVED, and always hides expenses/invoices', async () => {
      const { prisma, mock } = createMockPrisma();
      const service = new ProjectsService(prisma);

      mock.project.findUnique.mockResolvedValueOnce(
        buildProjectRecord({ status: ProjectStatus.CANCELLED }),
      );
      mock.auditLog.findMany.mockResolvedValueOnce([
        {
          entityId: PROJECT_ID,
          newValue: { rejectionReason: 'Revisi RAB' },
        },
      ]);

      const cancelledView = await service.findOne(PROJECT_ID, SALES_USER);
      expect(cancelledView).toMatchObject({
        estimatedCost: 120000000,
        rejectionReason: 'Revisi RAB',
        expenses: undefined,
        invoices: undefined,
      });

      mock.project.findUnique.mockResolvedValueOnce(
        buildProjectRecord({ status: ProjectStatus.APPROVED }),
      );

      const approvedView = await service.findOne(PROJECT_ID, SALES_USER);
      expect(approvedView).toMatchObject({
        estimatedCost: undefined,
        rejectionReason: null,
        expenses: undefined,
        invoices: undefined,
      });
    });

    it('throws NotFoundException when SALES views another sales rep project (IDOR)', async () => {
      const { prisma, mock } = createMockPrisma();
      const service = new ProjectsService(prisma);

      mock.project.findUnique.mockResolvedValue(
        buildProjectRecord({
          client: {
            ...buildProjectRecord().client,
            assignedSalesId: OTHER_SALES_ID,
          },
        }),
      );

      await expect(service.findOne(PROJECT_ID, SALES_USER)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create (Owner direct repeat order)', () => {
    it('directly approves RETAINER SPK when OWNER passes active FIELD_STAFF fieldLeadId', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.client.findUnique.mockResolvedValue({
        id: CLIENT_ID,
        type: ClientType.RETAINER,
        assignedSalesId: SALES_USER.id,
      });
      tx.user.findUnique.mockResolvedValue({
        id: FIELD_USER.id,
        role: Role.FIELD_STAFF,
        isActive: true,
      });
      tx.project.findFirst.mockResolvedValue(null);
      tx.project.create.mockResolvedValue(
        buildProjectRecord({
          status: ProjectStatus.APPROVED,
          fieldLeadId: FIELD_USER.id,
        }),
      );
      tx.auditLog.create.mockResolvedValue({});

      const result = await service.create(
        {
          clientId: CLIENT_ID,
          title: 'Repeat Order Maintenance',
          contractValue: 50000000,
          fieldLeadId: FIELD_USER.id,
        },
        OWNER_USER,
      );

      expect(tx.project.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: ProjectStatus.APPROVED,
            fieldLeadId: FIELD_USER.id,
          }),
        }),
      );
      expect(tx.auditLog.create).toHaveBeenCalledWith({
        data: {
          userId: OWNER_USER.id,
          entityName: 'Project',
          entityId: PROJECT_ID,
          action: 'APPROVE_SPK',
          newValue: {
            status: ProjectStatus.APPROVED,
            projectCode: 'SPK-2026-001',
            fieldLeadId: FIELD_USER.id,
            source: 'OWNER_RETAINER_DIRECT',
          },
        },
      });
      expect(result.status).toBe(ProjectStatus.APPROVED);
    });

    it('rejects inactive or non-FIELD_STAFF fieldLeadId for OWNER direct repeat order', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.client.findUnique.mockResolvedValue({
        id: CLIENT_ID,
        type: ClientType.RETAINER,
        assignedSalesId: SALES_USER.id,
      });
      tx.user.findUnique.mockResolvedValue({
        id: SALES_USER.id,
        role: Role.SALES,
        isActive: true,
      });

      await expect(
        service.create(
          {
            clientId: CLIENT_ID,
            title: 'Repeat Order',
            contractValue: 50000000,
            fieldLeadId: SALES_USER.id,
          },
          OWNER_USER,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('ignores fieldLeadId when SALES creates RETAINER SPK (stays PENDING_APPROVAL)', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.client.findUnique.mockResolvedValue({
        id: CLIENT_ID,
        type: ClientType.RETAINER,
        assignedSalesId: SALES_USER.id,
      });
      tx.project.findFirst.mockResolvedValue(null);
      tx.project.create.mockResolvedValue(
        buildProjectRecord({
          status: ProjectStatus.PENDING_APPROVAL,
          fieldLeadId: null,
        }),
      );

      const result = await service.create(
        {
          clientId: CLIENT_ID,
          title: 'Repeat Order Sales',
          contractValue: 50000000,
          fieldLeadId: FIELD_USER.id,
        },
        SALES_USER,
      );

      expect(tx.user.findUnique).not.toHaveBeenCalled();
      expect(tx.project.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: ProjectStatus.PENDING_APPROVAL,
            fieldLeadId: null,
          }),
        }),
      );
      expect(tx.auditLog.create).not.toHaveBeenCalled();
      expect(result.status).toBe(ProjectStatus.PENDING_APPROVAL);
    });
  });

  describe('createLog', () => {
    it('throws BadRequestException when progressPercent is 100 without photoUrl', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        fieldLeadId: FIELD_USER.id,
        status: ProjectStatus.IN_PROGRESS,
        progressPercent: 80,
      });

      await expect(
        service.createLog(
          PROJECT_ID,
          { progressPercent: 100, notes: 'Selesai', photoUrl: '   ' },
          FIELD_USER,
        ),
      ).rejects.toThrow(
        new BadRequestException(
          'Foto bukti penyelesaian wajib diunggah saat progres mencapai 100%',
        ),
      );
      expect(tx.projectLog.create).not.toHaveBeenCalled();
    });

    it('creates completion log when progressPercent is 100 with valid photoUrl', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        fieldLeadId: FIELD_USER.id,
        status: ProjectStatus.IN_PROGRESS,
        progressPercent: 80,
      });
      tx.projectLog.create.mockResolvedValue({
        id: 'log-1',
        projectId: PROJECT_ID,
        progressPercent: 100,
        notes: 'Selesai',
        photoUrl: 'project-logs/done.jpg',
      });
      tx.project.update.mockResolvedValue({});

      const result = await service.createLog(
        PROJECT_ID,
        {
          progressPercent: 100,
          notes: 'Selesai',
          photoUrl: 'project-logs/done.jpg',
        },
        FIELD_USER,
      );

      expect(result.progressPercent).toBe(100);
      expect(tx.project.update).toHaveBeenCalledWith({
        where: { id: PROJECT_ID },
        data: { progressPercent: 100, status: ProjectStatus.COMPLETED },
      });
    });

    it('throws ForbiddenException when another FIELD_STAFF tries to post log', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        projectCode: 'SPK-2026-001',
        fieldLeadId: '99999999-9999-4999-8999-999999999999',
        status: ProjectStatus.IN_PROGRESS,
        progressPercent: 50,
      });

      await expect(
        service.createLog(
          PROJECT_ID,
          { progressPercent: 60, notes: 'Update' },
          FIELD_USER,
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('toggleChecklistItem', () => {
    it('updates item checked state and computes suggestedProgressPercent', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);
      const itemId = '70000000-0000-4000-8000-000000000007';

      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        fieldLeadId: FIELD_USER.id,
        status: ProjectStatus.IN_PROGRESS,
      });
      tx.projectChecklistItem.findFirst.mockResolvedValue({ id: itemId });
      tx.projectChecklistItem.update.mockResolvedValue({
        id: itemId,
        projectId: PROJECT_ID,
        unitTag: 'Chiller #1',
        label: 'Cek tekanan freon',
        isChecked: true,
        checkedAt: new Date(),
        checkedById: FIELD_USER.id,
        sortOrder: 0,
        checkedBy: FIELD_USER,
      });
      tx.projectChecklistItem.findMany.mockResolvedValue([
        { isChecked: true },
        { isChecked: true },
        { isChecked: false },
        { isChecked: false },
      ]);

      const result = await service.toggleChecklistItem(
        PROJECT_ID,
        itemId,
        { isChecked: true },
        FIELD_USER,
      );

      expect(result.checklistSummary).toEqual({ total: 4, completed: 2 });
      expect(result.suggestedProgressPercent).toBe(50);
    });

    it('throws ForbiddenException when another FIELD_STAFF toggles checklist', async () => {
      const { prisma, tx } = createMockPrisma();
      const service = new ProjectsService(prisma);

      tx.project.findUnique.mockResolvedValue({
        id: PROJECT_ID,
        fieldLeadId: '99999999-9999-4999-8999-999999999999',
        status: ProjectStatus.IN_PROGRESS,
      });

      await expect(
        service.toggleChecklistItem(
          PROJECT_ID,
          '70000000-0000-4000-8000-000000000007',
          { isChecked: true },
          FIELD_USER,
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
