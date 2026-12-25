import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  decimalToNumber,
  toPrismaDecimal,
  type AuthenticatedUser,
  type DecimalLike,
} from '../../common/index.js';
import type { Prisma } from '../../generated/prisma/client.js';
import {
  ClientType,
  ContractStatus,
  QuotationStatus,
  Role,
} from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateContractFromQuotationDto } from './dto/create-contract-from-quotation.dto.js';
import type { GetContractsQueryDto } from './dto/get-contracts-query.dto.js';
import type { RejectContractDto } from './dto/reject-contract.dto.js';
import type { ResubmitContractDto } from './dto/resubmit-contract.dto.js';
import type { UploadSignedContractDto } from './dto/upload-signed-contract.dto.js';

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
} as const;

@Injectable()
export class ContractsService {
  constructor(private readonly prisma: PrismaService) {}

  async createFromQuotation(
    quotationId: string,
    dto: CreateContractFromQuotationDto,
    currentUser: AuthenticatedUser,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const quotation = await tx.quotation.findUnique({
        where: { id: quotationId },
        include: { contract: { select: { id: true } } },
      });

      // IDOR guard: SALES may only convert own quotations.
      if (
        !quotation ||
        (currentUser.role === Role.SALES &&
          quotation.salesId !== currentUser.id)
      ) {
        throw new NotFoundException('Penawaran tidak ditemukan');
      }

      if (quotation.status === QuotationStatus.LOST) {
        throw new BadRequestException(
          'Penawaran berstatus LOST tidak dapat dikonversi menjadi kontrak',
        );
      }

      if (quotation.status === QuotationStatus.WON || quotation.contract) {
        throw new ConflictException(
          'Penawaran ini sudah dikonversi menjadi kontrak',
        );
      }

      const contractNumber = await this.generateContractNumber(tx);
      const totalValueDecimal =
        dto.totalValue !== undefined
          ? toPrismaDecimal(dto.totalValue)
          : toPrismaDecimal(quotation.totalAmount);
      const termsAndCond = dto.termsAndCond?.trim()
        ? dto.termsAndCond.trim()
        : this.buildDefaultTerms(
            quotation.title,
            decimalToNumber(totalValueDecimal),
          );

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

  async findAll(query: GetContractsQueryDto, currentUser: AuthenticatedUser) {
    const contracts = await this.prisma.contract.findMany({
      where: {
        ...(query.status ? { status: query.status } : {}),
        // IDOR guard: SALES only lists contracts of own quotations.
        ...(currentUser.role === Role.SALES
          ? { quotation: { salesId: currentUser.id } }
          : {}),
      },
      include: CONTRACT_INCLUDE,
      orderBy: { createdAt: 'desc' },
      take: 200,
    });

    // Sort by workflow priority: pending, approved, signed, rejected, draft.
    const statusRank: Record<ContractStatus, number> = {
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
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
  }

  async approve(id: string, currentUser: AuthenticatedUser) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.contract.findUnique({
        where: { id },
        select: { id: true, status: true, contractNumber: true },
      });

      if (!existing) {
        throw new NotFoundException('Kontrak tidak ditemukan');
      }

      if (existing.status !== ContractStatus.PENDING_APPROVAL) {
        throw new BadRequestException(
          'Hanya kontrak berstatus PENDING_APPROVAL yang dapat disetujui',
        );
      }

      // Atomic conditional update: only one concurrent approval can win.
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
        throw new BadRequestException(
          'Hanya kontrak berstatus PENDING_APPROVAL yang dapat disetujui',
        );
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

  async reject(
    id: string,
    dto: RejectContractDto,
    currentUser: AuthenticatedUser,
  ) {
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
        throw new BadRequestException(
          'Hanya kontrak berstatus PENDING_APPROVAL yang dapat ditolak',
        );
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

  async resubmit(
    id: string,
    dto: ResubmitContractDto,
    currentUser: AuthenticatedUser,
  ) {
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

      // IDOR guard: SALES may only resubmit own contracts.
      if (
        !existing ||
        (currentUser.role === Role.SALES &&
          existing.quotation.salesId !== currentUser.id)
      ) {
        throw new NotFoundException('Kontrak tidak ditemukan');
      }

      if (existing.status !== ContractStatus.REJECTED) {
        throw new BadRequestException(
          'Hanya kontrak berstatus REJECTED yang dapat diajukan ulang',
        );
      }

      let nextTermsAndCond: string | undefined;
      if (dto.termsAndCond !== undefined) {
        const trimmed = dto.termsAndCond.trim();
        if (trimmed.length < 5) {
          throw new BadRequestException(
            'Syarat dan ketentuan minimal 5 karakter',
          );
        }
        nextTermsAndCond = trimmed;
      }

      const nextTotalValue =
        dto.totalValue !== undefined
          ? toPrismaDecimal(dto.totalValue)
          : undefined;

      // Atomic conditional update: only a REJECTED contract can be resubmitted.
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
        throw new BadRequestException(
          'Hanya kontrak berstatus REJECTED yang dapat diajukan ulang',
        );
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

  async uploadSigned(
    id: string,
    dto: UploadSignedContractDto,
    currentUser: AuthenticatedUser,
  ) {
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

      // IDOR guard: SALES may only upload documents for own contracts.
      if (
        !existing ||
        (currentUser.role === Role.SALES &&
          existing.quotation.salesId !== currentUser.id)
      ) {
        throw new NotFoundException('Kontrak tidak ditemukan');
      }

      const signedDocUrl = dto.signedDocUrl.trim();

      // Atomic conditional update: only an APPROVED contract can become SIGNED.
      const result = await tx.contract.updateMany({
        where: { id, status: ContractStatus.APPROVED },
        data: {
          signedDocUrl,
          status: ContractStatus.SIGNED,
        },
      });

      if (result.count !== 1) {
        throw new BadRequestException(
          'Hanya kontrak berstatus APPROVED yang dapat diunggah dokumen bertanda tangannya',
        );
      }

      // Automatically promote NEW_LEAD client to ONE_TIME once a contract is signed.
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

  private serializeContract<
    T extends {
      totalValue: DecimalLike;
      quotation?: { totalAmount: DecimalLike } | null;
    },
  >(contract: T) {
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

  private async generateContractNumber(
    tx: Prisma.TransactionClient,
  ): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `CTR-${year}-`;

    const latest = await tx.contract.findFirst({
      where: { contractNumber: { startsWith: prefix } },
      orderBy: { contractNumber: 'desc' },
      select: { contractNumber: true },
    });

    let nextSeq = 1;
    if (latest) {
      const parsed = Number.parseInt(
        latest.contractNumber.slice(prefix.length),
        10,
      );
      if (Number.isFinite(parsed) && parsed >= 0) {
        nextSeq = parsed + 1;
      }
    }

    return `${prefix}${String(nextSeq).padStart(3, '0')}`;
  }

  private buildDefaultTerms(title: string, totalValue: number): string {
    return [
      `1. Lingkup Pekerjaan: ${title} sesuai Rencana Anggaran Biaya (RAB) terlampir.`,
      `2. Nilai Kontrak: Rp ${totalValue.toLocaleString('id-ID')} (sudah termasuk PPN 11%).`,
      '3. Termin Pembayaran: DP 30% setelah SPK terbit, termin progres sesuai Berita Acara Kemajuan Pekerjaan, pelunasan setelah BAST.',
      '4. Masa Pemeliharaan: 90 (sembilan puluh) hari kalender setelah BAST.',
      '5. Denda Keterlambatan: 1‰ (satu per mil) dari nilai kontrak per hari, maksimal 5%.',
      '6. Perselisihan diselesaikan secara musyawarah, atau melalui Pengadilan Negeri domisili Pihak Pertama.',
    ].join('\n');
  }
}
