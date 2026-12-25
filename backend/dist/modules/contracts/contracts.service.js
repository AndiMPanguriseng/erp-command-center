var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { decimalToNumber, toPrismaDecimal, } from '../../common/index.js';
import { ClientType, ContractStatus, QuotationStatus, Role, } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
const CONTRACT_INCLUDE = {
    quotation: {
        select: {
            id: true,
            quotationCode: true,
            title: true,
            scopeOfWork: true,
            totalAmount: true,
            status: true,
            sales: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    role: true,
                },
            },
        },
    },
    client: {
        select: {
            id: true,
            companyName: true,
            contactPerson: true,
            phone: true,
            email: true,
            address: true,
            type: true,
        },
    },
    approvedBy: {
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
        },
    },
};
let ContractsService = class ContractsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createFromQuotation(quotationId, dto, currentUser) {
        return this.prisma.$transaction(async (tx) => {
            const quotation = await tx.quotation.findUnique({
                where: { id: quotationId },
                include: { contract: { select: { id: true } } },
            });
            if (!quotation ||
                (currentUser.role === Role.SALES &&
                    quotation.salesId !== currentUser.id)) {
                throw new NotFoundException('Penawaran tidak ditemukan');
            }
            if (quotation.status === QuotationStatus.LOST) {
                throw new BadRequestException('Penawaran berstatus LOST tidak dapat dikonversi menjadi kontrak');
            }
            if (quotation.status === QuotationStatus.WON || quotation.contract) {
                throw new ConflictException('Penawaran ini sudah dikonversi menjadi kontrak');
            }
            const contractNumber = await this.generateContractNumber(tx);
            const totalValueDecimal = dto.totalValue !== undefined
                ? toPrismaDecimal(dto.totalValue)
                : toPrismaDecimal(quotation.totalAmount);
            const termsAndCond = dto.termsAndCond?.trim()
                ? dto.termsAndCond.trim()
                : this.buildDefaultTerms(quotation.title, decimalToNumber(totalValueDecimal));
            await tx.quotation.update({
                where: { id: quotation.id },
                data: { status: QuotationStatus.WON },
            });
            const contract = await tx.contract.create({
                data: {
                    contractNumber,
                    quotationId: quotation.id,
                    clientId: quotation.clientId,
                    termsAndCond,
                    totalValue: totalValueDecimal,
                    status: ContractStatus.PENDING_APPROVAL,
                },
                include: CONTRACT_INCLUDE,
            });
            return this.serializeContract(contract);
        });
    }
    async findAll(query, currentUser) {
        const contracts = await this.prisma.contract.findMany({
            where: {
                ...(query.status ? { status: query.status } : {}),
                ...(currentUser.role === Role.SALES
                    ? { quotation: { salesId: currentUser.id } }
                    : {}),
            },
            include: CONTRACT_INCLUDE,
            orderBy: { createdAt: 'desc' },
            take: 200,
        });
        const statusRank = {
            [ContractStatus.PENDING_APPROVAL]: 1,
            [ContractStatus.APPROVED]: 2,
            [ContractStatus.SIGNED]: 3,
            [ContractStatus.REJECTED]: 4,
            [ContractStatus.DRAFT]: 5,
        };
        return contracts
            .map((contract) => this.serializeContract(contract))
            .sort((a, b) => {
            const rankDiff = statusRank[a.status] - statusRank[b.status];
            if (rankDiff !== 0) {
                return rankDiff;
            }
            return (new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        });
    }
    async approve(id, currentUser) {
        return this.prisma.$transaction(async (tx) => {
            const existing = await tx.contract.findUnique({
                where: { id },
                select: { id: true, status: true, contractNumber: true },
            });
            if (!existing) {
                throw new NotFoundException('Kontrak tidak ditemukan');
            }
            if (existing.status !== ContractStatus.PENDING_APPROVAL) {
                throw new BadRequestException('Hanya kontrak berstatus PENDING_APPROVAL yang dapat disetujui');
            }
            const result = await tx.contract.updateMany({
                where: { id, status: ContractStatus.PENDING_APPROVAL },
                data: {
                    status: ContractStatus.APPROVED,
                    approvedById: currentUser.id,
                    approvedAt: new Date(),
                    rejectionReason: null,
                },
            });
            if (result.count !== 1) {
                throw new BadRequestException('Hanya kontrak berstatus PENDING_APPROVAL yang dapat disetujui');
            }
            const updated = await tx.contract.findUniqueOrThrow({
                where: { id },
                include: CONTRACT_INCLUDE,
            });
            await tx.auditLog.create({
                data: {
                    userId: currentUser.id,
                    entityName: 'Contract',
                    entityId: updated.id,
                    action: 'APPROVE_CONTRACT',
                    oldValue: { status: existing.status },
                    newValue: {
                        status: ContractStatus.APPROVED,
                        contractNumber: updated.contractNumber,
                    },
                },
            });
            return this.serializeContract(updated);
        });
    }
    async reject(id, dto, currentUser) {
        return this.prisma.$transaction(async (tx) => {
            const existing = await tx.contract.findUnique({
                where: { id },
                select: { id: true, status: true, contractNumber: true },
            });
            if (!existing) {
                throw new NotFoundException('Kontrak tidak ditemukan');
            }
            const rejectionReason = dto.rejectionReason.trim();
            const result = await tx.contract.updateMany({
                where: { id, status: ContractStatus.PENDING_APPROVAL },
                data: {
                    status: ContractStatus.REJECTED,
                    rejectionReason,
                },
            });
            if (result.count !== 1) {
                throw new BadRequestException('Hanya kontrak berstatus PENDING_APPROVAL yang dapat ditolak');
            }
            const updated = await tx.contract.findUniqueOrThrow({
                where: { id },
                include: CONTRACT_INCLUDE,
            });
            await tx.auditLog.create({
                data: {
                    userId: currentUser.id,
                    entityName: 'Contract',
                    entityId: updated.id,
                    action: 'REJECT_CONTRACT',
                    oldValue: { status: existing.status },
                    newValue: {
                        status: ContractStatus.REJECTED,
                        contractNumber: updated.contractNumber,
                        rejectionReason,
                    },
                },
            });
            return this.serializeContract(updated);
        });
    }
    async resubmit(id, dto, currentUser) {
        return this.prisma.$transaction(async (tx) => {
            const existing = await tx.contract.findUnique({
                where: { id },
                select: {
                    id: true,
                    status: true,
                    contractNumber: true,
                    termsAndCond: true,
                    totalValue: true,
                    rejectionReason: true,
                    quotation: { select: { salesId: true } },
                },
            });
            if (!existing ||
                (currentUser.role === Role.SALES &&
                    existing.quotation.salesId !== currentUser.id)) {
                throw new NotFoundException('Kontrak tidak ditemukan');
            }
            if (existing.status !== ContractStatus.REJECTED) {
                throw new BadRequestException('Hanya kontrak berstatus REJECTED yang dapat diajukan ulang');
            }
            let nextTermsAndCond;
            if (dto.termsAndCond !== undefined) {
                const trimmed = dto.termsAndCond.trim();
                if (trimmed.length < 5) {
                    throw new BadRequestException('Syarat dan ketentuan minimal 5 karakter');
                }
                nextTermsAndCond = trimmed;
            }
            const nextTotalValue = dto.totalValue !== undefined
                ? toPrismaDecimal(dto.totalValue)
                : undefined;
            const result = await tx.contract.updateMany({
                where: { id, status: ContractStatus.REJECTED },
                data: {
                    status: ContractStatus.PENDING_APPROVAL,
                    rejectionReason: null,
                    approvedById: null,
                    approvedAt: null,
                    ...(nextTermsAndCond !== undefined
                        ? { termsAndCond: nextTermsAndCond }
                        : {}),
                    ...(nextTotalValue !== undefined
                        ? { totalValue: nextTotalValue }
                        : {}),
                },
            });
            if (result.count !== 1) {
                throw new BadRequestException('Hanya kontrak berstatus REJECTED yang dapat diajukan ulang');
            }
            const updated = await tx.contract.findUniqueOrThrow({
                where: { id },
                include: CONTRACT_INCLUDE,
            });
            await tx.auditLog.create({
                data: {
                    userId: currentUser.id,
                    entityName: 'Contract',
                    entityId: updated.id,
                    action: 'RESUBMIT_CONTRACT',
                    oldValue: {
                        status: existing.status,
                        totalValue: decimalToNumber(existing.totalValue),
                        rejectionReason: existing.rejectionReason,
                    },
                    newValue: {
                        status: ContractStatus.PENDING_APPROVAL,
                        contractNumber: updated.contractNumber,
                        totalValue: decimalToNumber(updated.totalValue),
                    },
                },
            });
            return this.serializeContract(updated);
        });
    }
    async uploadSigned(id, dto, currentUser) {
        return this.prisma.$transaction(async (tx) => {
            const existing = await tx.contract.findUnique({
                where: { id },
                select: {
                    id: true,
                    status: true,
                    signedDocUrl: true,
                    contractNumber: true,
                    clientId: true,
                    client: { select: { id: true, type: true } },
                    quotation: { select: { salesId: true } },
                },
            });
            if (!existing ||
                (currentUser.role === Role.SALES &&
                    existing.quotation.salesId !== currentUser.id)) {
                throw new NotFoundException('Kontrak tidak ditemukan');
            }
            const signedDocUrl = dto.signedDocUrl.trim();
            const result = await tx.contract.updateMany({
                where: { id, status: ContractStatus.APPROVED },
                data: {
                    signedDocUrl,
                    status: ContractStatus.SIGNED,
                },
            });
            if (result.count !== 1) {
                throw new BadRequestException('Hanya kontrak berstatus APPROVED yang dapat diunggah dokumen bertanda tangannya');
            }
            if (existing.client.type === ClientType.NEW_LEAD) {
                await tx.client.updateMany({
                    where: { id: existing.clientId, type: ClientType.NEW_LEAD },
                    data: { type: ClientType.ONE_TIME },
                });
            }
            const updated = await tx.contract.findUniqueOrThrow({
                where: { id },
                include: CONTRACT_INCLUDE,
            });
            await tx.auditLog.create({
                data: {
                    userId: currentUser.id,
                    entityName: 'Contract',
                    entityId: updated.id,
                    action: 'UPLOAD_SIGNED_CONTRACT',
                    oldValue: {
                        status: existing.status,
                        signedDocUrl: existing.signedDocUrl,
                    },
                    newValue: {
                        status: ContractStatus.SIGNED,
                        contractNumber: existing.contractNumber,
                        signedDocUrl,
                    },
                },
            });
            return this.serializeContract(updated);
        });
    }
    serializeContract(contract) {
        return {
            ...contract,
            totalValue: decimalToNumber(contract.totalValue),
            ...(contract.quotation
                ? {
                    quotation: {
                        ...contract.quotation,
                        totalAmount: decimalToNumber(contract.quotation.totalAmount),
                    },
                }
                : {}),
        };
    }
    async generateContractNumber(tx) {
        const year = new Date().getFullYear();
        const prefix = `CTR-${year}-`;
        const latest = await tx.contract.findFirst({
            where: { contractNumber: { startsWith: prefix } },
            orderBy: { contractNumber: 'desc' },
            select: { contractNumber: true },
        });
        let nextSeq = 1;
        if (latest) {
            const parsed = Number.parseInt(latest.contractNumber.slice(prefix.length), 10);
            if (Number.isFinite(parsed) && parsed >= 0) {
                nextSeq = parsed + 1;
            }
        }
        return `${prefix}${String(nextSeq).padStart(3, '0')}`;
    }
    buildDefaultTerms(title, totalValue) {
        return [
            `1. Lingkup Pekerjaan: ${title} sesuai Rencana Anggaran Biaya (RAB) terlampir.`,
            `2. Nilai Kontrak: Rp ${totalValue.toLocaleString('id-ID')} (sudah termasuk PPN 11%).`,
            '3. Termin Pembayaran: DP 30% setelah SPK terbit, termin progres sesuai Berita Acara Kemajuan Pekerjaan, pelunasan setelah BAST.',
            '4. Masa Pemeliharaan: 90 (sembilan puluh) hari kalender setelah BAST.',
            '5. Denda Keterlambatan: 1‰ (satu per mil) dari nilai kontrak per hari, maksimal 5%.',
            '6. Perselisihan diselesaikan secara musyawarah, atau melalui Pengadilan Negeri domisili Pihak Pertama.',
        ].join('\n');
    }
};
ContractsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], ContractsService);
export { ContractsService };
