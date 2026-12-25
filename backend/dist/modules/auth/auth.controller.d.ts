import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { type AuthenticatedUser } from '../../common/index.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
export declare class AuthController {
    private readonly authService;
    private readonly configService;
    constructor(authService: AuthService, configService: ConfigService);
    private buildRefreshCookieOptions;
    private extractSessionMeta;
    login(dto: LoginDto, req: Request, res: Response): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
            isActive: true;
        };
    }>;
    refresh(req: Request, res: Response): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
            isActive: true;
        };
    }>;
    logout(req: Request, res: Response): Promise<{
        loggedOut: boolean;
    }>;
    logoutAll(user: AuthenticatedUser, res: Response): Promise<{
        loggedOutAll: boolean;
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
