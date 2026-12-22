import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import {
  STORAGE_MIME_BY_EXTENSION,
  isExtensionAllowed,
  isValidStoragePath,
} from '../../common/index.js';
import type {
  AuthenticatedUser,
  StorageFolder,
} from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateDownloadUrlsDto } from './dto/create-download-urls.dto.js';
import type { CreateUploadTicketDto } from './dto/create-upload-ticket.dto.js';

const UPLOAD_ROLES: Record<StorageFolder, Role[]> = {
  contracts: [Role.SALES, Role.OWNER],
  progress: [Role.FIELD_STAFF, Role.OWNER],
  receipts: [Role.FIELD_STAFF, Role.FINANCE, Role.OWNER],
};

const DEFAULT_SIGNED_URL_TTL_SECONDS = 300;
const MIN_SIGNED_URL_TTL_SECONDS = 30;
const MAX_SIGNED_URL_TTL_SECONDS = 3600;
const STORAGE_TIMEOUT_MS = 10_000;

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly baseUrl: string;
  private readonly serviceKey: string;
  private readonly bucket: string;
  private readonly signedUrlTtl: number;

  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    this.baseUrl = config
      .getOrThrow<string>('SUPABASE_URL')
      .trim()
      .replace(/\/+$/, '');
    this.serviceKey = config
      .getOrThrow<string>('SUPABASE_SERVICE_ROLE_KEY')
      .trim();
    this.bucket = config.getOrThrow<string>('SUPABASE_STORAGE_BUCKET').trim();

    const configuredTtl = Number(
      config.get<string>('STORAGE_SIGNED_URL_TTL_SECONDS') ??
        DEFAULT_SIGNED_URL_TTL_SECONDS,
    );
    this.signedUrlTtl = Number.isFinite(configuredTtl)
      ? Math.min(
          Math.max(Math.trunc(configuredTtl), MIN_SIGNED_URL_TTL_SECONDS),
          MAX_SIGNED_URL_TTL_SECONDS,
        )
      : DEFAULT_SIGNED_URL_TTL_SECONDS;
  }

  /**
   * Creates a short-lived signed upload URL. The browser never holds the
   * service role key and the bucket stays private.
   */
  async createUploadTicket(dto: CreateUploadTicketDto, user: AuthenticatedUser) {
    if (!UPLOAD_ROLES[dto.folder].includes(user.role)) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin mengunggah berkas ke folder ini',
      );
    }

    const extension = dto.fileName.split('.').pop()?.toLowerCase() ?? '';
    if (!isExtensionAllowed(dto.folder, extension)) {
      throw new BadRequestException('Ekstensi file tidak diizinkan');
    }

    const allowedMimeTypes = STORAGE_MIME_BY_EXTENSION[extension] ?? [];
    if (dto.contentType && !allowedMimeTypes.includes(dto.contentType)) {
      throw new BadRequestException(
        'Tipe konten file tidak sesuai dengan ekstensinya',
      );
    }

    const path = `${dto.folder}/${randomUUID()}.${extension}`;
    const payload = await this.request(`/object/upload/sign/${this.bucket}/${path}`, {
      method: 'POST',
      body: JSON.stringify({}),
    });

    const relativeUrl =
      typeof payload === 'object' && payload !== null && 'url' in payload
        ? (payload as { url?: unknown }).url
        : null;

    if (typeof relativeUrl !== 'string' || relativeUrl.length === 0) {
      throw new BadGatewayException(
        'Gagal membuat URL unggah. Coba lagi beberapa saat lagi.',
      );
    }

    return { path, uploadUrl: this.absoluteUrl(relativeUrl) };
  }

  /**
   * Returns short-lived signed download URLs only for attachments that belong
   * to a record the current user may read.
   */
  async createSignedDownloadUrls(
    dto: CreateDownloadUrlsDto,
    user: AuthenticatedUser,
  ) {
    const requested = [...new Set(dto.paths)].filter(isValidStoragePath);
    const accessible = await this.filterAccessiblePaths(requested, user);

    return Promise.all(
      accessible.map(async (path) => {
        const payload = await this.request(`/object/sign/${this.bucket}/${path}`, {
          method: 'POST',
          body: JSON.stringify({ expiresIn: this.signedUrlTtl }),
        });

        const signedUrl =
          typeof payload === 'object' && payload !== null && 'signedURL' in payload
            ? (payload as { signedURL?: unknown }).signedURL
            : null;

        if (typeof signedUrl !== 'string' || signedUrl.length === 0) {
          throw new BadGatewayException(
            'Gagal membuat tautan berkas. Coba lagi beberapa saat lagi.',
          );
        }

        return { path, url: this.absoluteUrl(signedUrl) };
      }),
    );
  }

  private async filterAccessiblePaths(
    paths: string[],
    user: AuthenticatedUser,
  ): Promise<string[]> {
    if (paths.length === 0) {
      return [];
    }

    const [expenses, logs, contracts, payments] = await Promise.all([
      this.prisma.expense.findMany({
        where: { receiptUrl: { in: paths } },
        select: { receiptUrl: true, submittedById: true },
      }),
      this.prisma.projectLog.findMany({
        where: { photoUrl: { in: paths } },
        select: {
          photoUrl: true,
          project: {
            select: {
              fieldLeadId: true,
              client: { select: { assignedSalesId: true } },
            },
          },
        },
      }),
      this.prisma.contract.findMany({
        where: { signedDocUrl: { in: paths } },
        select: {
          signedDocUrl: true,
          quotation: { select: { salesId: true } },
          client: { select: { assignedSalesId: true } },
        },
      }),
      this.prisma.payment.findMany({
        where: { proofUrl: { in: paths } },
        select: { proofUrl: true },
      }),
    ]);

    const allowed = new Set<string>();
    const isOwner = user.role === Role.OWNER;
    const isFinance = user.role === Role.FINANCE;
    const isSales = user.role === Role.SALES;
    const isField = user.role === Role.FIELD_STAFF;

    for (const expense of expenses) {
      if (!expense.receiptUrl) continue;
      if (isOwner || isFinance || (isField && expense.submittedById === user.id)) {
        allowed.add(expense.receiptUrl);
      }
    }

    for (const log of logs) {
      if (!log.photoUrl) continue;
      const canRead =
        isOwner ||
        isFinance ||
        (isField && log.project.fieldLeadId === user.id) ||
        (isSales && log.project.client.assignedSalesId === user.id);
      if (canRead) {
        allowed.add(log.photoUrl);
      }
    }

    for (const contract of contracts) {
      if (!contract.signedDocUrl) continue;
      // Match ContractsService.uploadSigned: the owning sales of the quotation
      // (and the client's assigned sales) may read the signed document.
      if (
        isOwner ||
        (isSales &&
          (contract.quotation.salesId === user.id ||
            contract.client.assignedSalesId === user.id))
      ) {
        allowed.add(contract.signedDocUrl);
      }
    }

    for (const payment of payments) {
      if (!payment.proofUrl) continue;
      if (isOwner || isFinance) {
        allowed.add(payment.proofUrl);
      }
    }

    return paths.filter((path) => allowed.has(path));
  }

  private absoluteUrl(relative: string): string {
    if (/^https:\/\//i.test(relative)) {
      return relative;
    }

    const base = `${this.baseUrl}/storage/v1`;
    return `${base}${relative.startsWith('/') ? '' : '/'}${relative}`;
  }

  private async request(path: string, init: RequestInit): Promise<unknown> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), STORAGE_TIMEOUT_MS);

    try {
      const response = await fetch(`${this.baseUrl}/storage/v1${path}`, {
        ...init,
        signal: controller.signal,
        headers: {
          apikey: this.serviceKey,
          authorization: `Bearer ${this.serviceKey}`,
          'content-type': 'application/json',
        },
      });

      if (!response.ok) {
        const body = await response.text();
        this.logger.error(
          `Supabase Storage ${init.method ?? 'GET'} ${path} gagal (${response.status}): ${body.slice(0, 300)}`,
        );
        throw new BadGatewayException(
          'Layanan penyimpanan berkas sedang tidak tersedia',
        );
      }

      return (await response.json()) as unknown;
    } catch (error) {
      if (error instanceof BadGatewayException) {
        throw error;
      }
      this.logger.error(
        `Supabase Storage ${init.method ?? 'GET'} ${path} error: ${(error as Error).message}`,
      );
      throw new BadGatewayException(
        'Layanan penyimpanan berkas sedang tidak tersedia',
      );
    } finally {
      clearTimeout(timeout);
    }
  }
}
