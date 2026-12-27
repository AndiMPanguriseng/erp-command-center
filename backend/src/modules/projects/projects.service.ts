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
import { Prisma } from '../../generated/prisma/client.js';
import {
  ClientType,
  ContractStatus,
  ExpenseStatus,
  ProjectStatus,
  Role,
  ServiceType,
} from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { ApproveSpkDto } from './dto/approve-spk.dto.js';
import type { CreateProjectDto } from './dto/create-project.dto.js';
import type { CreateProjectLogDto } from './dto/create-project-log.dto.js';
import type { GetProjectsQueryDto } from './dto/get-projects-query.dto.js';
import type { RejectSpkDto } from './dto/reject-spk.dto.js';
import type { ResubmitSpkDto } from './dto/resubmit-spk.dto.js';
import type { ToggleChecklistItemDto } from './dto/toggle-checklist-item.dto.js';
import { getMepChecklistPreset } from './mep-checklist.presets.js';

const USER_SUMMARY_SELECT = {
  id: true,
  fullName: true,
  email: true,
  role: true,
} as const;

const PROJECT_BASE_INCLUDE = {
  client: {
    select: {
      id: true,
      companyName: true,
      contactPerson: true,
      phone: true,
      email: true,
      address: true,
      type: true,
      assignedSalesId: true,
      assignedSales: { select: USER_SUMMARY_SELECT },
    },
  },
  contract: {
    select: {
      id: true,
      contractNumber: true,
      status: true,
      totalValue: true,
      signedDocUrl: true,
    },
  },
  fieldLead: { select: USER_SUMMARY_SELECT },
  checklistItems: {
    orderBy: { sortOrder: 'asc' as const },
    include: {
      checkedBy: { select: USER_SUMMARY_SELECT },
    },
  },
} as const;

const LIST_LIMIT = 200;

const PROJECT_DETAIL_INCLUDE = {
  ...PROJECT_BASE_INCLUDE,
  logs: {
    orderBy: { createdAt: 'desc' as const },
    include: { fieldStaff: { select: USER_SUMMARY_SELECT } },
  },
  expenses: {
    orderBy: { createdAt: 'desc' as const },
    include: {
      submittedBy: { select: USER_SUMMARY_SELECT },
      approvedBy: { select: USER_SUMMARY_SELECT },
    },
  },
  invoices: {
    orderBy: { createdAt: 'desc' as const },
    include: {
      payments: {
        orderBy: { paymentDate: 'desc' as const },
        include: { verifiedBy: { select: USER_SUMMARY_SELECT } },
      },
    },
  },
} as const;

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProjectDto, currentUser: AuthenticatedUser) {
    if (!dto.contractId && !dto.clientId) {
      throw new BadRequestException(
        'contractId atau clientId wajib diisi',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      let clientId: string;
      let contractId: string | null = null;
      let contractValueDecimal: Prisma.Decimal;
      let directFieldLeadId: string | null = null;
      let resolvedServiceType: ServiceType;

      if (dto.contractId) {
        const contract = await tx.contract.findUnique({
          where: { id: dto.contractId },
          include: {
            project: { select: { id: true } },
            quotation: { select: { salesId: true, serviceType: true } },
          },
        });

        if (!contract) {
          throw new NotFoundException('Kontrak tidak ditemukan');
        }

        // IDOR guard: a SALES user may only submit SPK for own contracts.
        if (
          currentUser.role === Role.SALES &&
          contract.quotation.salesId !== currentUser.id
        ) {
          throw new NotFoundException('Kontrak tidak ditemukan');
        }

        if (contract.status !== ContractStatus.SIGNED) {
          throw new BadRequestException(
            'Kontrak harus berstatus SIGNED sebelum diajukan sebagai SPK',
          );
        }

        if (contract.project) {
          throw new BadRequestException(
            'Kontrak ini sudah memiliki proyek/SPK',
          );
        }

        clientId = contract.clientId;
        contractId = contract.id;
        contractValueDecimal = toPrismaDecimal(contract.totalValue);
        resolvedServiceType =
          dto.serviceType ?? contract.quotation.serviceType;
      } else {
        const client = await tx.client.findUnique({
          where: { id: dto.clientId },
          select: { id: true, type: true, assignedSalesId: true },
        });

        if (!client) {
          throw new NotFoundException('Klien tidak ditemukan');
        }

        // IDOR guard: a SALES user may only submit SPK for own clients.
        if (
          currentUser.role === Role.SALES &&
          client.assignedSalesId !== currentUser.id
        ) {
          throw new NotFoundException('Klien tidak ditemukan');
        }

        if (client.type !== ClientType.RETAINER) {
          throw new BadRequestException(
            'Pengajuan SPK tanpa kontrak hanya untuk klien bertipe RETAINER',
          );
        }

        if (dto.contractValue === undefined) {
          throw new BadRequestException(
            'Nilai kontrak wajib diisi untuk SPK klien RETAINER',
          );
        }

        clientId = client.id;
        contractValueDecimal = toPrismaDecimal(dto.contractValue);
        resolvedServiceType =
          dto.serviceType ?? ServiceType.PREVENTIVE_MAINTENANCE;

        // OWNER direct repeat order for RETAINER client can assign field lead and approve immediately.
        // SALES cannot self-approve or assign a fieldLeadId (ignored; stays PENDING_APPROVAL).
        if (currentUser.role === Role.OWNER && dto.fieldLeadId) {
          const fieldLead = await tx.user.findUnique({
            where: { id: dto.fieldLeadId },
            select: { id: true, role: true, isActive: true },
          });

          if (!fieldLead) {
            throw new NotFoundException('PIC lapangan tidak ditemukan');
          }

          if (fieldLead.role !== Role.FIELD_STAFF || !fieldLead.isActive) {
            throw new BadRequestException(
              'PIC lapangan harus pengguna aktif dengan role FIELD_STAFF',
            );
          }

          directFieldLeadId = fieldLead.id;
        }
      }

      const projectCode = await this.generateProjectCode(tx);
      const estimatedCostDecimal =
        dto.estimatedCost !== undefined
          ? toPrismaDecimal(dto.estimatedCost)
          : new Prisma.Decimal(0);
      const isDirectApproved = directFieldLeadId !== null;

      const checklistSource =
        dto.checklistItems && dto.checklistItems.length > 0
          ? dto.checklistItems
          : getMepChecklistPreset(resolvedServiceType);

      const checklistCreates = checklistSource.map((item, index) => ({
        unitTag: item.unitTag?.trim() || null,
        label: item.label.trim(),
        sortOrder: index,
      }));

      const created = await tx.project.create({
        data: {
          projectCode,
          clientId,
          contractId,
          fieldLeadId: directFieldLeadId,
          serviceType: resolvedServiceType,
          title: dto.title.trim(),
          unitSummary: dto.unitSummary?.trim() || null,
          contractValue: contractValueDecimal,
          estimatedCost: estimatedCostDecimal,
          status: isDirectApproved
            ? ProjectStatus.APPROVED
            : ProjectStatus.PENDING_APPROVAL,
          locationAddress: dto.locationAddress?.trim() || null,
          province: dto.province?.trim() || null,
          city: dto.city?.trim() || null,
          latitude: dto.latitude ?? null,
          longitude: dto.longitude ?? null,
          startDate: dto.startDate ? new Date(dto.startDate) : null,
          deadline: dto.deadline ? new Date(dto.deadline) : null,
          ...(checklistCreates.length > 0
            ? { checklistItems: { create: checklistCreates } }
            : {}),
        },
        include: PROJECT_BASE_INCLUDE,
      });

      if (isDirectApproved) {
        await tx.auditLog.create({
          data: {
            userId: currentUser.id,
            entityName: 'Project',
            entityId: created.id,
            action: 'APPROVE_SPK',
            newValue: {
              status: ProjectStatus.APPROVED,
              projectCode: created.projectCode,
              fieldLeadId: directFieldLeadId,
              source: 'OWNER_RETAINER_DIRECT',
            },
          },
        });
      }

      return this.serializeProject(created);
    });
  }

  async findAll(query: GetProjectsQueryDto, currentUser: AuthenticatedUser) {
    const where: Prisma.ProjectWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.clientId ? { clientId: query.clientId } : {}),
    };

    if (currentUser.role === Role.FIELD_STAFF) {
      where.fieldLeadId = currentUser.id;
      where.status = query.status
        ? query.status
        : { not: ProjectStatus.PENDING_APPROVAL };
      if (query.status === ProjectStatus.PENDING_APPROVAL) {
        return [];
      }
    }

    // IDOR guard: SALES only lists projects of own clients.
    if (currentUser.role === Role.SALES) {
      where.client = { assignedSalesId: currentUser.id };
    }

    const projects = await this.prisma.project.findMany({
      where,
      include: PROJECT_BASE_INCLUDE,
      orderBy: { createdAt: 'desc' },
      take: LIST_LIMIT,
    });

    const cancelledIds = projects
      .filter((project) => project.status === ProjectStatus.CANCELLED)
      .map((project) => project.id);
    const rejectionReasonMap =
      await this.getSpkRejectionReasonMap(cancelledIds);

    return projects.map((project) => {
      const rejectionReason =
        project.status === ProjectStatus.CANCELLED
          ? (rejectionReasonMap.get(project.id) ?? null)
          : null;

      return currentUser.role === Role.FIELD_STAFF
        ? { ...this.serializeFieldStaffProject(project), rejectionReason }
        : { ...this.serializeProject(project), rejectionReason };
    });
  }

  async findOne(id: string, currentUser: AuthenticatedUser) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: PROJECT_DETAIL_INCLUDE,
    });

    if (!project) {
      throw new NotFoundException('Proyek tidak ditemukan');
    }

    if (
      currentUser.role === Role.FIELD_STAFF &&
      (project.fieldLeadId !== currentUser.id ||
        project.status === ProjectStatus.PENDING_APPROVAL)
    ) {
      throw new NotFoundException('Proyek tidak ditemukan');
    }

    // IDOR guard: SALES may only view projects of own clients.
    if (
      currentUser.role === Role.SALES &&
      project.client.assignedSalesId !== currentUser.id
    ) {
      throw new NotFoundException('Proyek tidak ditemukan');
    }

    const rejectionReason =
      project.status === ProjectStatus.CANCELLED
        ? ((await this.getSpkRejectionReasonMap([project.id])).get(
            project.id,
          ) ?? null)
        : null;

    // Everything except OWNER/FINANCE gets a reduced, non-financial view.
    if (currentUser.role === Role.FIELD_STAFF) {
      return {
        ...this.serializeFieldStaffProject(project),
        rejectionReason,
        // Contract document and costs are not part of the field view.
        contract: project.contract
          ? {
              id: project.contract.id,
              contractNumber: project.contract.contractNumber,
              status: project.contract.status,
            }
          : null,
        logs: project.logs,
        // Field staff only sees their own expense claims.
        expenses: project.expenses
          .filter((expense) => expense.submittedById === currentUser.id)
          .map((expense) => ({
            ...expense,
            amount: decimalToNumber(expense.amount),
          })),
      };
    }

    if (currentUser.role === Role.SALES) {
      const canSeeEstimatedCost =
        project.status === ProjectStatus.PENDING_APPROVAL ||
        project.status === ProjectStatus.CANCELLED;

      return {
        ...this.serializeProject(project),
        rejectionReason,
        // SALES can inspect own estimatedCost while SPK is pending/cancelled for revision,
        // but must never see expenses or invoice/payment data.
        ...(canSeeEstimatedCost ? {} : { estimatedCost: undefined }),
        expenses: undefined,
        invoices: undefined,
      };
    }

    const totalApprovedExpenses = project.expenses
      .filter((expense) => expense.status === ExpenseStatus.APPROVED)
      .reduce(
        (sum, expense) => sum.add(toPrismaDecimal(expense.amount)),
        new Prisma.Decimal(0),
      );

    const totalInvoiced = project.invoices.reduce(
      (sum, invoice) => sum.add(toPrismaDecimal(invoice.amount)),
      new Prisma.Decimal(0),
    );

    const totalPaid = project.invoices.reduce(
      (invoiceSum, invoice) =>
        invoice.payments.reduce(
          (paymentSum, payment) =>
            paymentSum.add(toPrismaDecimal(payment.amountPaid)),
          invoiceSum,
        ),
      new Prisma.Decimal(0),
    );

    const contractValueDecimal = toPrismaDecimal(project.contractValue);
    const realProfit = contractValueDecimal.sub(totalApprovedExpenses);
    const remainingReceivables = totalInvoiced.sub(totalPaid);

    return {
      ...this.serializeProject(project),
      rejectionReason,
      realProfit: decimalToNumber(realProfit),
      totalApprovedExpenses: decimalToNumber(totalApprovedExpenses),
      totalInvoiced: decimalToNumber(totalInvoiced),
      totalPaid: decimalToNumber(totalPaid),
      remainingReceivables: decimalToNumber(
        remainingReceivables.isNegative()
          ? new Prisma.Decimal(0)
          : remainingReceivables,
      ),
    };
  }

  async approveSpk(
    id: string,
    dto: ApproveSpkDto,
    currentUser: AuthenticatedUser,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.project.findUnique({
        where: { id },
        select: {
          id: true,
          projectCode: true,
          status: true,
          fieldLeadId: true,
        },
      });

      if (!existing) {
        throw new NotFoundException('Proyek tidak ditemukan');
      }

      if (existing.status !== ProjectStatus.PENDING_APPROVAL) {
        throw new BadRequestException(
          'Hanya SPK berstatus PENDING_APPROVAL yang dapat disetujui',
        );
      }

      const fieldLead = await tx.user.findUnique({
        where: { id: dto.fieldLeadId },
        select: { id: true, role: true, isActive: true },
      });

      if (!fieldLead) {
        throw new NotFoundException('PIC lapangan tidak ditemukan');
      }

      if (fieldLead.role !== Role.FIELD_STAFF || !fieldLead.isActive) {
        throw new BadRequestException(
          'PIC lapangan harus pengguna aktif dengan role FIELD_STAFF',
        );
      }

      const result = await tx.project.updateMany({
        where: { id, status: ProjectStatus.PENDING_APPROVAL },
        data: {
          status: ProjectStatus.APPROVED,
          fieldLeadId: fieldLead.id,
        },
      });

      if (result.count !== 1) {
        throw new BadRequestException(
          'Hanya SPK berstatus PENDING_APPROVAL yang dapat disetujui',
        );
      }

      const updated = await tx.project.findUniqueOrThrow({
        where: { id },
        include: PROJECT_DETAIL_INCLUDE,
      });

      await tx.auditLog.create({
        data: {
          userId: currentUser.id,
          entityName: 'Project',
          entityId: updated.id,
          action: 'APPROVE_SPK',
          oldValue: {
            status: existing.status,
            ...(existing.fieldLeadId
              ? { fieldLeadId: existing.fieldLeadId }
              : {}),
          },
          newValue: {
            status: ProjectStatus.APPROVED,
            projectCode: updated.projectCode,
            fieldLeadId: fieldLead.id,
          },
        },
      });

      return this.serializeProject(updated);
    });
  }

  async rejectSpk(
    id: string,
    dto: RejectSpkDto,
    currentUser: AuthenticatedUser,
  ) {
    const rejectionReason = dto.rejectionReason.trim();
    if (rejectionReason.length < 3) {
      throw new BadRequestException('Alasan penolakan minimal 3 karakter');
    }

    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.project.findUnique({
        where: { id },
        select: {
          id: true,
          projectCode: true,
          status: true,
        },
      });

      if (!existing) {
        throw new NotFoundException('Proyek tidak ditemukan');
      }

      if (existing.status !== ProjectStatus.PENDING_APPROVAL) {
        throw new BadRequestException(
          'Hanya SPK berstatus PENDING_APPROVAL yang dapat ditolak',
        );
      }

      const result = await tx.project.updateMany({
        where: { id, status: ProjectStatus.PENDING_APPROVAL },
        data: { status: ProjectStatus.CANCELLED },
      });

      if (result.count !== 1) {
        throw new BadRequestException(
          'Hanya SPK berstatus PENDING_APPROVAL yang dapat ditolak',
        );
      }

      const updated = await tx.project.findUniqueOrThrow({
        where: { id },
        include: PROJECT_DETAIL_INCLUDE,
      });

      await tx.auditLog.create({
        data: {
          userId: currentUser.id,
          entityName: 'Project',
          entityId: updated.id,
          action: 'REJECT_SPK',
          oldValue: { status: ProjectStatus.PENDING_APPROVAL },
          newValue: {
            status: ProjectStatus.CANCELLED,
            projectCode: updated.projectCode,
            rejectionReason,
          },
        },
      });

      return {
        ...this.serializeProject(updated),
        rejectionReason,
      };
    });
  }

  async resubmitSpk(
    id: string,
    dto: ResubmitSpkDto,
    currentUser: AuthenticatedUser,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.project.findUnique({
        where: { id },
        select: {
          id: true,
          projectCode: true,
          status: true,
          contractId: true,
          fieldLeadId: true,
          title: true,
          contractValue: true,
          estimatedCost: true,
          client: { select: { assignedSalesId: true } },
          contract: { select: { totalValue: true } },
          _count: {
            select: { logs: true, expenses: true, invoices: true },
          },
        },
      });

      // IDOR guard: SALES may only revise projects of own clients.
      if (
        !existing ||
        (currentUser.role === Role.SALES &&
          existing.client.assignedSalesId !== currentUser.id)
      ) {
        throw new NotFoundException('Proyek tidak ditemukan');
      }

      if (existing.status !== ProjectStatus.CANCELLED) {
        throw new BadRequestException(
          'Hanya SPK berstatus CANCELLED yang dapat diajukan ulang',
        );
      }

      if (existing.fieldLeadId !== null) {
        throw new BadRequestException(
          'SPK yang sudah memiliki PIC lapangan tidak dapat diajukan ulang',
        );
      }

      if (
        existing._count.logs > 0 ||
        existing._count.expenses > 0 ||
        existing._count.invoices > 0
      ) {
        throw new BadRequestException(
          'SPK yang sudah memiliki log progres, pengeluaran, atau tagihan tidak dapat diajukan ulang',
        );
      }

      const updateData: Prisma.ProjectUpdateManyMutationInput = {
        status: ProjectStatus.PENDING_APPROVAL,
      };

      if (dto.serviceType !== undefined) {
        updateData.serviceType = dto.serviceType;
      }

      if (dto.title !== undefined) {
        const trimmedTitle = dto.title.trim();
        if (!trimmedTitle) {
          throw new BadRequestException('Judul proyek tidak boleh kosong');
        }
        updateData.title = trimmedTitle;
      }

      if (dto.unitSummary !== undefined) {
        updateData.unitSummary = dto.unitSummary.trim() || null;
      }

      if (existing.contractId !== null) {
        // Contract-backed SPK always preserves the contract's totalValue.
        if (existing.contract) {
          updateData.contractValue = toPrismaDecimal(
            existing.contract.totalValue,
          );
        }
      } else if (dto.contractValue !== undefined) {
        if (dto.contractValue <= 0) {
          throw new BadRequestException('Nilai kontrak harus lebih dari 0');
        }
        updateData.contractValue = toPrismaDecimal(dto.contractValue);
      }

      if (dto.estimatedCost !== undefined) {
        updateData.estimatedCost = toPrismaDecimal(dto.estimatedCost);
      }
      if (dto.locationAddress !== undefined) {
        updateData.locationAddress = dto.locationAddress.trim() || null;
      }
      if (dto.province !== undefined) {
        updateData.province = dto.province.trim() || null;
      }
      if (dto.city !== undefined) {
        updateData.city = dto.city.trim() || null;
      }
      if (dto.latitude !== undefined) {
        updateData.latitude = dto.latitude;
      }
      if (dto.longitude !== undefined) {
        updateData.longitude = dto.longitude;
      }
      if (dto.startDate !== undefined) {
        updateData.startDate = new Date(dto.startDate);
      }
      if (dto.deadline !== undefined) {
        updateData.deadline = new Date(dto.deadline);
      }

      const result = await tx.project.updateMany({
        where: {
          id,
          status: ProjectStatus.CANCELLED,
          fieldLeadId: null,
        },
        data: updateData,
      });

      if (result.count !== 1) {
        throw new BadRequestException(
          'Hanya SPK berstatus CANCELLED yang dapat diajukan ulang',
        );
      }

      if (dto.checklistItems !== undefined) {
        await tx.projectChecklistItem.deleteMany({ where: { projectId: id } });
        if (dto.checklistItems.length > 0) {
          await tx.projectChecklistItem.createMany({
            data: dto.checklistItems.map((item, index) => ({
              projectId: id,
              unitTag: item.unitTag?.trim() || null,
              label: item.label.trim(),
              sortOrder: index,
            })),
          });
        }
      }

      const updated = await tx.project.findUniqueOrThrow({
        where: { id },
        include: PROJECT_BASE_INCLUDE,
      });

      await tx.auditLog.create({
        data: {
          userId: currentUser.id,
          entityName: 'Project',
          entityId: updated.id,
          action: 'RESUBMIT_SPK',
          oldValue: {
            status: existing.status,
            title: existing.title,
            contractValue: decimalToNumber(existing.contractValue),
            estimatedCost: decimalToNumber(existing.estimatedCost),
          },
          newValue: {
            status: ProjectStatus.PENDING_APPROVAL,
            projectCode: updated.projectCode,
            title: updated.title,
            contractValue: decimalToNumber(updated.contractValue),
            estimatedCost: decimalToNumber(updated.estimatedCost),
          },
        },
      });

      return {
        ...this.serializeProject(updated),
        rejectionReason: null,
      };
    });
  }

  async toggleChecklistItem(
    projectId: string,
    itemId: string,
    dto: ToggleChecklistItemDto,
    currentUser: AuthenticatedUser,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({
        where: { id: projectId },
        select: {
          id: true,
          fieldLeadId: true,
          status: true,
        },
      });

      if (!project) {
        throw new NotFoundException('Proyek tidak ditemukan');
      }

      if (
        currentUser.role === Role.FIELD_STAFF &&
        project.fieldLeadId !== currentUser.id
      ) {
        throw new ForbiddenException(
          'Anda bukan PIC lapangan untuk proyek ini',
        );
      }

      if (
        project.status === ProjectStatus.PENDING_APPROVAL ||
        project.status === ProjectStatus.CANCELLED ||
        project.status === ProjectStatus.COMPLETED
      ) {
        throw new BadRequestException(
          'Checklist tidak dapat diubah pada status proyek saat ini',
        );
      }

      const item = await tx.projectChecklistItem.findFirst({
        where: { id: itemId, projectId },
        select: { id: true },
      });

      if (!item) {
        throw new NotFoundException('Item checklist tidak ditemukan');
      }

      const updatedItem = await tx.projectChecklistItem.update({
        where: { id: itemId },
        data: {
          isChecked: dto.isChecked,
          checkedAt: dto.isChecked ? new Date() : null,
          checkedById: dto.isChecked ? currentUser.id : null,
        },
        include: {
          checkedBy: { select: USER_SUMMARY_SELECT },
        },
      });

      const items = await tx.projectChecklistItem.findMany({
        where: { projectId },
        select: { isChecked: true },
      });

      const total = items.length;
      const completed = items.filter((entry) => entry.isChecked).length;
      const suggestedProgressPercent =
        total > 0 ? Math.round((completed / total) * 100) : 0;

      return {
        item: updatedItem,
        checklistSummary: { total, completed },
        suggestedProgressPercent,
      };
    });
  }

  async createLog(
    projectId: string,
    dto: CreateProjectLogDto,
    currentUser: AuthenticatedUser,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({
        where: { id: projectId },
        select: {
          id: true,
          projectCode: true,
          fieldLeadId: true,
          status: true,
          progressPercent: true,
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
        project.status === ProjectStatus.PENDING_APPROVAL ||
        project.status === ProjectStatus.CANCELLED ||
        project.status === ProjectStatus.COMPLETED
      ) {
        throw new BadRequestException(
          'Proyek pada status ini tidak dapat menerima log progres',
        );
      }

      if (dto.progressPercent < project.progressPercent) {
        throw new BadRequestException(
          'Persentase progres tidak boleh lebih kecil dari progres saat ini',
        );
      }

      if (dto.progressPercent === 100 && !dto.photoUrl?.trim()) {
        throw new BadRequestException(
          'Foto bukti penyelesaian wajib diunggah saat progres mencapai 100%',
        );
      }

      if (dto.checkedItemIds !== undefined) {
        const checkedSet = new Set(dto.checkedItemIds);
        const existingItems = await tx.projectChecklistItem.findMany({
          where: { projectId: project.id },
          select: { id: true, isChecked: true },
        });
        const toCheckIds = existingItems
          .filter((item) => checkedSet.has(item.id) && !item.isChecked)
          .map((item) => item.id);
        const toUncheckIds = existingItems
          .filter((item) => !checkedSet.has(item.id) && item.isChecked)
          .map((item) => item.id);

        if (toCheckIds.length > 0) {
          await tx.projectChecklistItem.updateMany({
            where: { projectId: project.id, id: { in: toCheckIds } },
            data: {
              isChecked: true,
              checkedAt: new Date(),
              checkedById: currentUser.id,
            },
          });
        }
        if (toUncheckIds.length > 0) {
          await tx.projectChecklistItem.updateMany({
            where: { projectId: project.id, id: { in: toUncheckIds } },
            data: {
              isChecked: false,
              checkedAt: null,
              checkedById: null,
            },
          });
        }
      }

      const nextStatus =
        dto.progressPercent >= 100
          ? ProjectStatus.COMPLETED
          : dto.progressPercent === 0
            ? ProjectStatus.SURVEY
            : ProjectStatus.IN_PROGRESS;

      const log = await tx.projectLog.create({
        data: {
          projectId: project.id,
          fieldStaffId: currentUser.id,
          progressPercent: dto.progressPercent,
          notes: dto.notes.trim(),
          beforePhotoUrl: dto.beforePhotoUrl?.trim() || null,
          photoUrl: dto.photoUrl?.trim() || null,
        },
        include: {
          fieldStaff: { select: USER_SUMMARY_SELECT },
        },
      });

      await tx.project.update({
        where: { id: project.id },
        data: {
          progressPercent: dto.progressPercent,
          status: nextStatus,
        },
      });

      return log;
    });
  }

  private buildChecklistSummary(
    checklistItems?: { isChecked: boolean }[],
  ): { total: number; completed: number } {
    const items = checklistItems ?? [];
    return {
      total: items.length,
      completed: items.filter((item) => item.isChecked).length,
    };
  }

  private serializeProject<
    T extends {
      contractValue: DecimalLike;
      estimatedCost: DecimalLike;
      checklistItems?: { isChecked: boolean }[];
      contract?: { totalValue: DecimalLike } | null;
      expenses?: { amount: DecimalLike }[];
      invoices?: {
        amount: DecimalLike;
        payments?: { amountPaid: DecimalLike }[];
      }[];
    },
  >(project: T) {
    return {
      ...project,
      contractValue: decimalToNumber(project.contractValue),
      estimatedCost: decimalToNumber(project.estimatedCost),
      checklistSummary: this.buildChecklistSummary(project.checklistItems),
      ...(project.contract
        ? {
            contract: {
              ...project.contract,
              totalValue: decimalToNumber(project.contract.totalValue),
            },
          }
        : {}),
      ...(project.expenses
        ? {
            expenses: project.expenses.map((expense) => ({
              ...expense,
              amount: decimalToNumber(expense.amount),
            })),
          }
        : {}),
      ...(project.invoices
        ? {
            invoices: project.invoices.map((invoice) => ({
              ...invoice,
              amount: decimalToNumber(invoice.amount),
              ...(invoice.payments
                ? {
                    payments: invoice.payments.map((payment) => ({
                      ...payment,
                      amountPaid: decimalToNumber(payment.amountPaid),
                    })),
                  }
                : {}),
            })),
          }
        : {}),
    };
  }

  /**
   * Operational view for FIELD_STAFF: no contract value, estimated cost or
   * signed document URL.
   */
  private serializeFieldStaffProject<
    T extends {
      id: string;
      projectCode: string;
      clientId: string;
      contractId: string | null;
      fieldLeadId: string | null;
      serviceType: ServiceType;
      title: string;
      unitSummary: string | null;
      progressPercent: number;
      status: ProjectStatus;
      locationAddress: string | null;
      province: string | null;
      city: string | null;
      latitude: number | null;
      longitude: number | null;
      startDate: Date | null;
      deadline: Date | null;
      createdAt: Date;
      updatedAt: Date;
      client: unknown;
      fieldLead: unknown;
      checklistItems?: { isChecked: boolean }[];
    },
  >(project: T) {
    return {
      id: project.id,
      projectCode: project.projectCode,
      clientId: project.clientId,
      contractId: project.contractId,
      fieldLeadId: project.fieldLeadId,
      serviceType: project.serviceType,
      title: project.title,
      unitSummary: project.unitSummary,
      progressPercent: project.progressPercent,
      status: project.status,
      locationAddress: project.locationAddress,
      province: project.province,
      city: project.city,
      latitude: project.latitude,
      longitude: project.longitude,
      startDate: project.startDate,
      deadline: project.deadline,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      client: project.client,
      fieldLead: project.fieldLead,
      ...(project.checklistItems
        ? { checklistItems: project.checklistItems }
        : {}),
      checklistSummary: this.buildChecklistSummary(project.checklistItems),
    };
  }

  private async generateProjectCode(
    tx: Prisma.TransactionClient,
  ): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `SPK-${year}-`;

    const latest = await tx.project.findFirst({
      where: { projectCode: { startsWith: prefix } },
      orderBy: { projectCode: 'desc' },
      select: { projectCode: true },
    });

    let nextSeq = 1;
    if (latest) {
      const parsed = Number.parseInt(
        latest.projectCode.slice(prefix.length),
        10,
      );
      if (Number.isFinite(parsed) && parsed >= 0) {
        nextSeq = parsed + 1;
      }
    }

    return `${prefix}${String(nextSeq).padStart(3, '0')}`;
  }

  private async getSpkRejectionReasonMap(
    projectIds: string[],
  ): Promise<Map<string, string | null>> {
    const reasonMap = new Map<string, string | null>();
    if (projectIds.length === 0) {
      return reasonMap;
    }

    const logs = await this.prisma.auditLog.findMany({
      where: {
        entityName: 'Project',
        action: 'REJECT_SPK',
        entityId: { in: projectIds },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        entityId: true,
        newValue: true,
      },
    });

    for (const log of logs) {
      if (reasonMap.has(log.entityId)) {
        continue;
      }
      reasonMap.set(log.entityId, this.extractRejectionReason(log.newValue));
    }

    return reasonMap;
  }

  private extractRejectionReason(
    newValue: Prisma.JsonValue | null,
  ): string | null {
    if (newValue && typeof newValue === 'object' && !Array.isArray(newValue)) {
      const reason = (newValue as Record<string, unknown>).rejectionReason;
      if (typeof reason === 'string' && reason.trim().length > 0) {
        return reason.trim();
      }
    }
    return null;
  }
}
