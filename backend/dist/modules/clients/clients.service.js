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
import { ClientType, Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
const SALES_SELECT = {
    id: true,
    fullName: true,
    email: true,
    role: true,
};
let ClientsService = class ClientsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(query, currentUser) {
        return this.prisma.client.findMany({
            where: {
                ...(query.type ? { type: query.type } : {}),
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
    async create(dto, currentUser) {
        if (dto.type === ClientType.RETAINER && currentUser.role !== Role.OWNER) {
            throw new ForbiddenException('Hanya Owner yang dapat menetapkan klien bertipe RETAINER');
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
    async resolveAssignedSalesId(dto, currentUser) {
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
                throw new BadRequestException('User yang ditugaskan harus memiliki role SALES atau OWNER');
            }
            return salesUser.id;
        }
        return currentUser.id;
    }
};
ClientsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], ClientsService);
export { ClientsService };
