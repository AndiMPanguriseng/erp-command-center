import { type AuthenticatedUser } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { ClientsService } from './clients.service.js';
import { CreateClientDto } from './dto/create-client.dto.js';
import { GetClientsQueryDto } from './dto/get-clients-query.dto.js';
export declare class ClientsController {
    private readonly clientsService;
    constructor(clientsService: ClientsService);
    findAll(query: GetClientsQueryDto, user: AuthenticatedUser): Promise<({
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
        type: import("../../generated/prisma/enums.js").ClientType;
        assignedSalesId: string;
    })[]>;
    create(dto: CreateClientDto, user: AuthenticatedUser): Promise<{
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
        type: import("../../generated/prisma/enums.js").ClientType;
        assignedSalesId: string;
    }>;
}
