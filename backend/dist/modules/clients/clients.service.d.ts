import type { AuthenticatedUser } from '../../common/index.js';
import { ClientType, Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateClientDto } from './dto/create-client.dto.js';
import type { GetClientsQueryDto } from './dto/get-clients-query.dto.js';
export declare class ClientsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(query: GetClientsQueryDto, currentUser: AuthenticatedUser): Promise<({
        _count: {
            contracts: number;
            quotations: number;
            projects: number;
        };
        assignedSales: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string | null;
        companyName: string;
        contactPerson: string;
        phone: string;
        address: string | null;
        type: ClientType;
        assignedSalesId: string;
    })[]>;
    create(dto: CreateClientDto, currentUser: AuthenticatedUser): Promise<{
        assignedSales: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string | null;
        companyName: string;
        contactPerson: string;
        phone: string;
        address: string | null;
        type: ClientType;
        assignedSalesId: string;
    }>;
    private resolveAssignedSalesId;
}
