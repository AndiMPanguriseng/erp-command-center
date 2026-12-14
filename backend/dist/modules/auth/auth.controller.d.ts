import { type AuthenticatedUser } from '../../common/index.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
            isActive: true;
        };
    }>;
    getMe(user: AuthenticatedUser): Promise<{
        id: string;
        email: string;
        fullName: string;
        role: import("../../generated/prisma/enums.js").Role;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
