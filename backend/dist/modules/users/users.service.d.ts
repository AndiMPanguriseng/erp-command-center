import { PrismaService } from '../../prisma/prisma.service.js';
import type { GetUsersQueryDto } from './dto/get-users-query.dto.js';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(query: GetUsersQueryDto): Promise<{
        id: string;
        email: string;
        fullName: string;
        role: import("../../generated/prisma/enums.js").Role;
        isActive: boolean;
        createdAt: Date;
    }[]>;
}
