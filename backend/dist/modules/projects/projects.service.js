var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { decimalToNumber, toPrismaDecimal, } from '../../common/index.js';
import { Prisma } from '../../generated/prisma/client.js';
import { ClientType, ContractStatus, ExpenseStatus, ProjectStatus, Role, ServiceType, } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { getMepChecklistPreset } from './mep-checklist.presets.js';
const USER_SUMMARY_SELECT = {
    id: true,
    fullName: true,
    email: true,
    role: true,
};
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
        orderBy: { sortOrder: 'asc' },
        include: {
            checkedBy: { select: USER_SUMMARY_SELECT },
        },
    },
};
const LIST_LIMIT = 200;
const PROJECT_DETAIL_INCLUDE = {
    ...PROJECT_BASE_INCLUDE,
    logs: {
        orderBy: { createdAt: 'desc' },
        include: { fieldStaff: { select: USER_SUMMARY_SELECT } },
    },
    expenses: {
        orderBy: { createdAt: 'desc' },
        include: {
            submittedBy: { select: USER_SUMMARY_SELECT },
            approvedBy: { select: USER_SUMMARY_SELECT },
        },
    },
    invoices: {
        orderBy: { createdAt: 'desc' },
        include: {
            payments: {
                orderBy: { paymentDate: 'desc' },
                include: { verifiedBy: { select: USER_SUMMARY_SELECT } },
            },
        },
    },
};
let ProjectsService = class ProjectsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, currentUser) {
        if (!dto.contractId && !dto.clientId) {
            throw new BadRequestException('contractId atau clientId wajib diisi');
        }
        return this.prisma.$transaction(async (tx) => {
            let clientId;
            let contractId = null;
            let contractValueDecimal;
            let directFieldLeadId = null;
            let resolvedServiceType;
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
                if (currentUser.role === Role.SALES &&
                    contract.quotation.salesId !== currentUser.id) {
                    throw new NotFoundException('Kontrak tidak ditemukan');
                }
                if (contract.status !== ContractStatus.SIGNED) {
                    throw new BadRequestException('Kontrak harus berstatus SIGNED sebelum diajukan sebagai SPK');
                }
                if (contract.project) {
                    throw new BadRequestException('Kontrak ini sudah memiliki proyek/SPK');
                }
                clientId = contract.clientId;
                contractId = contract.id;
                contractValueDecimal = toPrismaDecimal(contract.totalValue);
                resolvedServiceType =
                    dto.serviceType ?? contract.quotation.serviceType;
            }
            else {
                const client = await tx.client.findUnique({
                    where: { id: dto.clientId },
                    select: { id: true, type: true, assignedSalesId: true },
                });
                if (!client) {
                    throw new NotFoundException('Klien tidak ditemukan');
                }
                if (currentUser.role === Role.SALES &&
                    client.assignedSalesId !== currentUser.id) {
                    throw new NotFoundException('Klien tidak ditemukan');
                }
                if (client.type !== ClientType.RETAINER) {
                    throw new BadRequestException('Pengajuan SPK tanpa kontrak hanya untuk klien bertipe RETAINER');
                }
                if (dto.contractValue === undefined) {
                    throw new BadRequestException('Nilai kontrak wajib diisi untuk SPK klien RETAINER');
                }
                clientId = client.id;
                contractValueDecimal = toPrismaDecimal(dto.contractValue);
                resolvedServiceType =
                    dto.serviceType ?? ServiceType.PREVENTIVE_MAINTENANCE;
                if (currentUser.role === Role.OWNER && dto.fieldLeadId) {
                    const fieldLead = await tx.user.findUnique({
                        where: { id: dto.fieldLeadId },
                        select: { id: true, role: true, isActive: true },
                    });
                    if (!fieldLead) {
                        throw new NotFoundException('PIC lapangan tidak ditemukan');
                    }
                    if (fieldLead.role !== Role.FIELD_STAFF || !fieldLead.isActive) {
                        throw new BadRequestException('PIC lapangan harus pengguna aktif dengan role FIELD_STAFF');
                    }
                    directFieldLeadId = fieldLead.id;
                }
            }
            const projectCode = await this.generateProjectCode(tx);
            const estimatedCostDecimal = dto.estimatedCost !== undefined
                ? toPrismaDecimal(dto.estimatedCost)
                : new Prisma.Decimal(0);
            const isDirectApproved = directFieldLeadId !== null;
            const checklistSource = dto.checklistItems && dto.checklistItems.length > 0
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
    async findAll(query, currentUser) {
        const where = {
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
        const rejectionReasonMap = await this.getSpkRejectionReasonMap(cancelledIds);
        return projects.map((project) => {
            const rejectionReason = project.status === ProjectStatus.CANCELLED
                ? (rejectionReasonMap.get(project.id) ?? null)
                : null;
            return currentUser.role === Role.FIELD_STAFF
                ? { ...this.serializeFieldStaffProject(project), rejectionReason }
                : { ...this.serializeProject(project), rejectionReason };
        });
    }
    async findOne(id, currentUser) {
        const project = await this.prisma.project.findUnique({
            where: { id },
            include: PROJECT_DETAIL_INCLUDE,
        });
        if (!project) {
            throw new NotFoundException('Proyek tidak ditemukan');
        }
        if (currentUser.role === Role.FIELD_STAFF &&
            (project.fieldLeadId !== currentUser.id ||
                project.status === ProjectStatus.PENDING_APPROVAL)) {
            throw new NotFoundException('Proyek tidak ditemukan');
        }
        if (currentUser.role === Role.SALES &&
            project.client.assignedSalesId !== currentUser.id) {
            throw new NotFoundException('Proyek tidak ditemukan');
        }
        const rejectionReason = project.status === ProjectStatus.CANCELLED
            ? ((await this.getSpkRejectionReasonMap([project.id])).get(project.id) ?? null)
            : null;
        if (currentUser.role === Role.FIELD_STAFF) {
            return {
                ...this.serializeFieldStaffProject(project),
                rejectionReason,
                contract: project.contract
                    ? {
                        id: project.contract.id,
                        contractNumber: project.contract.contractNumber,
                        status: project.contract.status,
                    }
                    : null,
                logs: project.logs,
                expenses: project.expenses
                    .filter((expense) => expense.submittedById === currentUser.id)
                    .map((expense) => ({
                    ...expense,
                    amount: decimalToNumber(expense.amount),
                })),
            };
        }
        if (currentUser.role === Role.SALES) {
            const canSeeEstimatedCost = project.status === ProjectStatus.PENDING_APPROVAL ||
                project.status === ProjectStatus.CANCELLED;
            return {
                ...this.serializeProject(project),
                rejectionReason,
                ...(canSeeEstimatedCost ? {} : { estimatedCost: undefined }),
                expenses: undefined,
                invoices: undefined,
            };
        }
        const totalApprovedExpenses = project.expenses
            .filter((expense) => expense.status === ExpenseStatus.APPROVED)
            .reduce((sum, expense) => sum.add(toPrismaDecimal(expense.amount)), new Prisma.Decimal(0));
        const totalInvoiced = project.invoices.reduce((sum, invoice) => sum.add(toPrismaDecimal(invoice.amount)), new Prisma.Decimal(0));
        const totalPaid = project.invoices.reduce((invoiceSum, invoice) => invoice.payments.reduce((paymentSum, payment) => paymentSum.add(toPrismaDecimal(payment.amountPaid)), invoiceSum), new Prisma.Decimal(0));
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
            remainingReceivables: decimalToNumber(remainingReceivables.isNegative()
                ? new Prisma.Decimal(0)
                : remainingReceivables),
        };
    }
    async approveSpk(id, dto, currentUser) {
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
                throw new BadRequestException('Hanya SPK berstatus PENDING_APPROVAL yang dapat disetujui');
            }
            const fieldLead = await tx.user.findUnique({
                where: { id: dto.fieldLeadId },
                select: { id: true, role: true, isActive: true },
            });
            if (!fieldLead) {
                throw new NotFoundException('PIC lapangan tidak ditemukan');
            }
            if (fieldLead.role !== Role.FIELD_STAFF || !fieldLead.isActive) {
                throw new BadRequestException('PIC lapangan harus pengguna aktif dengan role FIELD_STAFF');
            }
            const result = await tx.project.updateMany({
                where: { id, status: ProjectStatus.PENDING_APPROVAL },
                data: {
                    status: ProjectStatus.APPROVED,
                    fieldLeadId: fieldLead.id,
                },
            });
            if (result.count !== 1) {
                throw new BadRequestException('Hanya SPK berstatus PENDING_APPROVAL yang dapat disetujui');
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
    async rejectSpk(id, dto, currentUser) {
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
                throw new BadRequestException('Hanya SPK berstatus PENDING_APPROVAL yang dapat ditolak');
            }
            const result = await tx.project.updateMany({
                where: { id, status: ProjectStatus.PENDING_APPROVAL },
                data: { status: ProjectStatus.CANCELLED },
            });
            if (result.count !== 1) {
                throw new BadRequestException('Hanya SPK berstatus PENDING_APPROVAL yang dapat ditolak');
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
    async resubmitSpk(id, dto, currentUser) {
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
            if (!existing ||
                (currentUser.role === Role.SALES &&
                    existing.client.assignedSalesId !== currentUser.id)) {
                throw new NotFoundException('Proyek tidak ditemukan');
            }
            if (existing.status !== ProjectStatus.CANCELLED) {
                throw new BadRequestException('Hanya SPK berstatus CANCELLED yang dapat diajukan ulang');
            }
            if (existing.fieldLeadId !== null) {
                throw new BadRequestException('SPK yang sudah memiliki PIC lapangan tidak dapat diajukan ulang');
            }
            if (existing._count.logs > 0 ||
                existing._count.expenses > 0 ||
                existing._count.invoices > 0) {
                throw new BadRequestException('SPK yang sudah memiliki log progres, pengeluaran, atau tagihan tidak dapat diajukan ulang');
            }
            const updateData = {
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
                if (existing.contract) {
                    updateData.contractValue = toPrismaDecimal(existing.contract.totalValue);
                }
            }
            else if (dto.contractValue !== undefined) {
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
                throw new BadRequestException('Hanya SPK berstatus CANCELLED yang dapat diajukan ulang');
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
    async toggleChecklistItem(projectId, itemId, dto, currentUser) {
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
            if (currentUser.role === Role.FIELD_STAFF &&
                project.fieldLeadId !== currentUser.id) {
                throw new ForbiddenException('Anda bukan PIC lapangan untuk proyek ini');
            }
            if (project.status === ProjectStatus.PENDING_APPROVAL ||
                project.status === ProjectStatus.CANCELLED ||
                project.status === ProjectStatus.COMPLETED) {
                throw new BadRequestException('Checklist tidak dapat diubah pada status proyek saat ini');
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
            const suggestedProgressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
            return {
                item: updatedItem,
                checklistSummary: { total, completed },
                suggestedProgressPercent,
            };
        });
    }
    async createLog(projectId, dto, currentUser) {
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
                throw new ForbiddenException('Anda bukan PIC lapangan untuk proyek ini');
            }
            if (project.status === ProjectStatus.PENDING_APPROVAL ||
                project.status === ProjectStatus.CANCELLED ||
                project.status === ProjectStatus.COMPLETED) {
                throw new BadRequestException('Proyek pada status ini tidak dapat menerima log progres');
            }
            if (dto.progressPercent < project.progressPercent) {
                throw new BadRequestException('Persentase progres tidak boleh lebih kecil dari progres saat ini');
            }
            if (dto.progressPercent === 100 && !dto.photoUrl?.trim()) {
                throw new BadRequestException('Foto bukti penyelesaian wajib diunggah saat progres mencapai 100%');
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
            const nextStatus = dto.progressPercent >= 100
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
    buildChecklistSummary(checklistItems) {
        const items = checklistItems ?? [];
        return {
            total: items.length,
            completed: items.filter((item) => item.isChecked).length,
        };
    }
    serializeProject(project) {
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
    serializeFieldStaffProject(project) {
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
    async generateProjectCode(tx) {
        const year = new Date().getFullYear();
        const prefix = `SPK-${year}-`;
        const latest = await tx.project.findFirst({
            where: { projectCode: { startsWith: prefix } },
            orderBy: { projectCode: 'desc' },
            select: { projectCode: true },
        });
        let nextSeq = 1;
        if (latest) {
            const parsed = Number.parseInt(latest.projectCode.slice(prefix.length), 10);
            if (Number.isFinite(parsed) && parsed >= 0) {
                nextSeq = parsed + 1;
            }
        }
        return `${prefix}${String(nextSeq).padStart(3, '0')}`;
    }
    async getSpkRejectionReasonMap(projectIds) {
        const reasonMap = new Map();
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
    extractRejectionReason(newValue) {
        if (newValue && typeof newValue === 'object' && !Array.isArray(newValue)) {
            const reason = newValue.rejectionReason;
            if (typeof reason === 'string' && reason.trim().length > 0) {
                return reason.trim();
            }
        }
        return null;
    }
};
ProjectsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], ProjectsService);
export { ProjectsService };
