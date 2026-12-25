import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { JwtPayload } from '../../common/interfaces/authenticated-user.interface.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { DEFAULT_REFRESH_TTL_DAYS } from './auth.constants.js';
import type { LoginDto } from './dto/login.dto.js';

const BCRYPT_ROUNDS = 10;
const LOGIN_FAILED_MESSAGE = 'Email atau password salah';
const INVALID_REFRESH_MESSAGE =
  'Refresh token tidak valid atau sudah kedaluwarsa';
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface SessionMeta {
  userAgent?: string;
  ipAddress?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  getRefreshTtlMs(): number {
    const raw = this.configService.get<string>('REFRESH_TOKEN_TTL_DAYS');
    const days = raw ? Number(raw) : DEFAULT_REFRESH_TTL_DAYS;
    if (!Number.isFinite(days) || days <= 0) {
      return DEFAULT_REFRESH_TTL_DAYS * MS_PER_DAY;
    }
    return Math.floor(days * MS_PER_DAY);
  }

  private hashToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
  }

  private generateOpaqueToken(): string {
    return randomBytes(48).toString('base64url');
  }

  private async signAccessToken(user: {
    id: string;
    email: string;
    role: JwtPayload['role'];
    tokenVersion: number;
  }): Promise<string> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion,
    };
    return this.jwtService.signAsync(payload);
  }

  async login(dto: LoginDto, meta?: SessionMeta) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    // Same generic message and similar timing for unknown, inactive and
    // wrong-password accounts so the endpoint cannot be used to enumerate users.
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

  async refresh(rawRefreshToken: string, meta?: SessionMeta) {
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

    // Reuse detection: if a rotated/revoked token is presented again, revoke
    // the entire token family to contain potential token theft.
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

  async logout(rawRefreshToken: string | null) {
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

  async logoutAll(userId: string) {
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

  async getMe(userId: string) {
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
      throw new UnauthorizedException(
        'User tidak ditemukan atau tidak aktif',
      );
    }

    return user;
  }
}
