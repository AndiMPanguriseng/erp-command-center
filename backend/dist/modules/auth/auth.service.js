var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service.js';
import { DEFAULT_REFRESH_TTL_DAYS } from './auth.constants.js';
const BCRYPT_ROUNDS = 10;
const LOGIN_FAILED_MESSAGE = 'Email atau password salah';
const INVALID_REFRESH_MESSAGE = 'Refresh token tidak valid atau sudah kedaluwarsa';
const MS_PER_DAY = 24 * 60 * 60 * 1000;
let AuthService = class AuthService {
    prisma;
    jwtService;
    configService;
    constructor(prisma, jwtService, configService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    getRefreshTtlMs() {
        const raw = this.configService.get('REFRESH_TOKEN_TTL_DAYS');
        const days = raw ? Number(raw) : DEFAULT_REFRESH_TTL_DAYS;
        if (!Number.isFinite(days) || days <= 0) {
            return DEFAULT_REFRESH_TTL_DAYS * MS_PER_DAY;
        }
        return Math.floor(days * MS_PER_DAY);
    }
    hashToken(rawToken) {
        return createHash('sha256').update(rawToken).digest('hex');
    }
    generateOpaqueToken() {
        return randomBytes(48).toString('base64url');
    }
    async signAccessToken(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            tokenVersion: user.tokenVersion,
        };
        return this.jwtService.signAsync(payload);
    }
    async login(dto, meta) {
        const email = dto.email.trim().toLowerCase();
        const user = await this.prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
            throw new UnauthorizedException(LOGIN_FAILED_MESSAGE);
        }
        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid || !user.isActive) {
            throw new UnauthorizedException(LOGIN_FAILED_MESSAGE);
        }
        const accessToken = await this.signAccessToken(user);
        const refreshToken = this.generateOpaqueToken();
        const expiresAt = new Date(Date.now() + this.getRefreshTtlMs());
        await this.prisma.refreshToken.create({
            data: {
                userId: user.id,
                tokenHash: this.hashToken(refreshToken),
                familyId: randomUUID(),
                expiresAt,
                userAgent: meta?.userAgent?.slice(0, 255),
                ipAddress: meta?.ipAddress?.slice(0, 64),
            },
        });
        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                isActive: user.isActive,
            },
        };
    }
    async refresh(rawRefreshToken, meta) {
        const tokenHash = this.hashToken(rawRefreshToken);
        const existing = await this.prisma.refreshToken.findUnique({
            where: { tokenHash },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                        role: true,
                        isActive: true,
                        tokenVersion: true,
                    },
                },
            },
        });
        if (!existing) {
            throw new UnauthorizedException(INVALID_REFRESH_MESSAGE);
        }
        const now = new Date();
        if (existing.revokedAt !== null) {
            await this.prisma.refreshToken.updateMany({
                where: { familyId: existing.familyId, revokedAt: null },
                data: { revokedAt: now },
            });
            throw new UnauthorizedException(INVALID_REFRESH_MESSAGE);
        }
        if (existing.expiresAt <= now || !existing.user.isActive) {
            await this.prisma.refreshToken.update({
                where: { id: existing.id },
                data: { revokedAt: now },
            });
            throw new UnauthorizedException(INVALID_REFRESH_MESSAGE);
        }
        const nextRefreshToken = this.generateOpaqueToken();
        const nextExpiresAt = new Date(Date.now() + this.getRefreshTtlMs());
        await this.prisma.$transaction(async (tx) => {
            const created = await tx.refreshToken.create({
                data: {
                    userId: existing.userId,
                    tokenHash: this.hashToken(nextRefreshToken),
                    familyId: existing.familyId,
                    expiresAt: nextExpiresAt,
                    userAgent: meta?.userAgent?.slice(0, 255),
                    ipAddress: meta?.ipAddress?.slice(0, 64),
                },
            });
            await tx.refreshToken.update({
                where: { id: existing.id },
                data: {
                    revokedAt: now,
                    replacedByTokenId: created.id,
                },
            });
        });
        const accessToken = await this.signAccessToken(existing.user);
        return {
            accessToken,
            refreshToken: nextRefreshToken,
            user: {
                id: existing.user.id,
                email: existing.user.email,
                fullName: existing.user.fullName,
                role: existing.user.role,
                isActive: existing.user.isActive,
            },
        };
    }
    async logout(rawRefreshToken) {
        if (!rawRefreshToken) {
            return { loggedOut: true };
        }
        const tokenHash = this.hashToken(rawRefreshToken);
        await this.prisma.refreshToken.updateMany({
            where: { tokenHash, revokedAt: null },
            data: { revokedAt: new Date() },
        });
        return { loggedOut: true };
    }
    async logoutAll(userId) {
        const now = new Date();
        await this.prisma.$transaction([
            this.prisma.user.update({
                where: { id: userId },
                data: { tokenVersion: { increment: 1 } },
            }),
            this.prisma.refreshToken.updateMany({
                where: { userId, revokedAt: null },
                data: { revokedAt: now },
            }),
        ]);
        return { loggedOutAll: true };
    }
    async getMe(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        if (!user || !user.isActive) {
            throw new UnauthorizedException('User tidak ditemukan atau tidak aktif');
        }
        return user;
    }
};
AuthService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        JwtService,
        ConfigService])
], AuthService);
export { AuthService };
