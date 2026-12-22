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
import { ClientType, ContractStatus, ExpenseStatus, ProjectStatus, Role, } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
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
            if (dto.contractId) {
                const contract = await tx.contract.findUnique({
                    where: { id: dto.contractId },
                    include: {
                        project: { select: { id: true } },
                        quotation: { select: { salesId: true } },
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
            }
            const projectCode = await this.generateProjectCode(tx);
            const estimatedCostDecimal = dto.estimatedCost !== undefined
                ? toPrismaDecimal(dto.estimatedCost)
                : new Prisma.Decimal(0);
            const created = await tx.project.create({
                data: {
                    projectCode,
                    clientId,
                    contractId,
                    title: dto.title.trim(),
                    contractValue: contractValueDecimal,
                    estimatedCost: estimatedCostDecimal,
                    status: ProjectStatus.PENDING_APPROVAL,
                    locationAddress: dto.locationAddress?.trim() || null,
                    province: dto.province?.trim() || null,
                    city: dto.city?.trim() || null,
                    latitude: dto.latitude ?? null,
                    longitude: dto.longitude ?? null,
                    startDate: dto.startDate ? new Date(dto.startDate) : null,
                    deadline: dto.deadline ? new Date(dto.deadline) : null,
                },
                include: PROJECT_BASE_INCLUDE,
            });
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
        return projects.map((project) => currentUser.role === Role.FIELD_STAFF
            ? this.serializeFieldStaffProject(project)
            : this.serializeProject(project));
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
        if (currentUser.role === Role.FIELD_STAFF) {
            return {
                ...this.serializeFieldStaffProject(project),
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
            return {
                ...this.serializeProject(project),
                estimatedCost: undefined,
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
    serializeProject(project) {
        return {
            ...project,
            contractValue: decimalToNumber(project.contractValue),
            estimatedCost: decimalToNumber(project.estimatedCost),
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
            title: project.title,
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
};
ProjectsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], ProjectsService);
export { ProjectsService };
