import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { LoginDto } from './dto/login.dto.js';
export interface SessionMeta {
    userAgent?: string;
    ipAddress?: string;
}
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    private readonly configService;
    constructor(prisma: PrismaService, jwtService: JwtService, configService: ConfigService);
    getRefreshTtlMs(): number;
    private hashToken;
    private generateOpaqueToken;
    private signAccessToken;
    login(dto: LoginDto, meta?: SessionMeta): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
            isActive: true;
        };
    }>;
    refresh(rawRefreshToken: string, meta?: SessionMeta): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
            isActive: true;
        };
    }>;
    logout(rawRefreshToken: string | null): Promise<{
        loggedOut: boolean;
    }>;
    logoutAll(userId: string): Promise<{
        loggedOutAll: boolean;
    }>;
    getMe(userId: string): Promise<{
        id: string;
        email: string;
        fullName: string;
        role: import("../../generated/prisma/enums.js").Role;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
