import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../../common/index.js';
import { ClientType, Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateClientDto } from './dto/create-client.dto.js';
import type { GetClientsQueryDto } from './dto/get-clients-query.dto.js';

const SALES_SELECT = {
  id: true,
  fullName: true,
  email: true,
  role: true,
} as const;

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: GetClientsQueryDto, currentUser: AuthenticatedUser) {
    return this.prisma.client.findMany({
      where: {
        ...(query.type ? { type: query.type } : {}),
        // IDOR guard: SALES only lists own clients.
        ...(currentUser.role === Role.SALES
          ? { assignedSalesId: currentUser.id }
          : {}),
      },
      include: {
        assignedSales: { select: SALES_SELECT },
        _count: {
          select: {
            quotations: true,
            contracts: true,
            projects: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  async create(dto: CreateClientDto, currentUser: AuthenticatedUser) {
    // RETAINER clients skip Gerbang 1 (contract approval), so only OWNER may
    // create them to keep the approval gate meaningful.
    if (dto.type === ClientType.RETAINER && currentUser.role !== Role.OWNER) {
      throw new ForbiddenException(
        'Hanya Owner yang dapat menetapkan klien bertipe RETAINER',
      );
    }

    const assignedSalesId = await this.resolveAssignedSalesId(dto, currentUser);

    return this.prisma.client.create({
      data: {
        companyName: dto.companyName.trim(),
        contactPerson: dto.contactPerson.trim(),
        phone: dto.phone.trim(),
        email: dto.email ? dto.email.trim().toLowerCase() : null,
        address: dto.address ? dto.address.trim() : null,
        type: dto.type ?? ClientType.NEW_LEAD,
        assignedSalesId,
      },
      include: {
        assignedSales: { select: SALES_SELECT },
      },
    });
  }

  private async resolveAssignedSalesId(
    dto: CreateClientDto,
    currentUser: AuthenticatedUser,
  ): Promise<string> {
    if (currentUser.role === Role.OWNER && dto.assignedSalesId) {
      const salesUser = await this.prisma.user.findUnique({
        where: { id: dto.assignedSalesId },
        select: { id: true, role: true, isActive: true },
      });

      if (!salesUser) {
        throw new NotFoundException('Sales yang ditugaskan tidak ditemukan');
      }

      if (!salesUser.isActive) {
        throw new BadRequestException('Sales yang ditugaskan tidak aktif');
      }

      if (salesUser.role !== Role.SALES && salesUser.role !== Role.OWNER) {
        throw new BadRequestException(
          'User yang ditugaskan harus memiliki role SALES atau OWNER',
        );
      }

      return salesUser.id;
    }

    return currentUser.id;
  }
}
