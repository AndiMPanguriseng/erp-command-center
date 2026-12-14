import { Role } from '../../generated/prisma/enums.js';
import { GetUsersQueryDto } from './dto/get-users-query.dto.js';
import { UsersService } from './users.service.js';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(query: GetUsersQueryDto): Promise<{
        id: string;
        email: string;
        fullName: string;
        role: Role;
        isActive: boolean;
        createdAt: Date;
    }[]>;
}
