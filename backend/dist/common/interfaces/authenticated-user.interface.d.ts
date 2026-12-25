import type { Role } from '../../generated/prisma/enums.js';
export interface JwtPayload {
    sub: string;
    email: string;
    role: Role;
    tokenVersion: number;
}
export interface AuthenticatedUser {
    id: string;
    email: string;
    fullName: string;
    role: Role;
    isActive: boolean;
}
