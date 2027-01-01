import { UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Role } from '../../generated/prisma/enums.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let authService: AuthService;
  let prismaMock: {
    user: {
      findUnique: ReturnType<typeof vi.fn>;
    };
    refreshToken: {
      create: ReturnType<typeof vi.fn>;
    };
  };
  let jwtMock: {
    signAsync: ReturnType<typeof vi.fn>;
  };
  let configMock: {
    get: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    prismaMock = {
      user: {
        findUnique: vi.fn(),
      },
      refreshToken: {
        create: vi.fn().mockResolvedValue({}),
      },
    };
    jwtMock = {
      signAsync: vi.fn().mockResolvedValue('signed-jwt-token'),
    };
    configMock = {
      get: vi.fn().mockReturnValue(undefined),
    };
    authService = new AuthService(
      prismaMock as unknown as PrismaService,
      jwtMock as unknown as JwtService,
      configMock as unknown as ConfigService,
    );
  });

  describe('login', () => {
    it('returns accessToken, refreshToken and sanitized user on valid credentials', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      prismaMock.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: 'owner@karyaops.id',
        password: hashedPassword,
        fullName: 'Budi Santoso',
        role: Role.OWNER,
        isActive: true,
        tokenVersion: 0,
      });

      const result = await authService.login({
        email: '  OWNER@karyaops.id ',
        password: 'password123',
      });

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'owner@karyaops.id' },
      });
      expect(jwtMock.signAsync).toHaveBeenCalledWith({
        sub: 'user-1',
        email: 'owner@karyaops.id',
        role: Role.OWNER,
        tokenVersion: 0,
      });
      expect(prismaMock.refreshToken.create).toHaveBeenCalledTimes(1);
      expect(result).toEqual({
        accessToken: 'signed-jwt-token',
        refreshToken: expect.any(String),
        user: {
          id: 'user-1',
          email: 'owner@karyaops.id',
          fullName: 'Budi Santoso',
          role: Role.OWNER,
          isActive: true,
        },
      });
    });

    it('throws UnauthorizedException if user not found', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(
        authService.login({ email: 'missing@karyaops.id', password: '123' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException if password is wrong', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      prismaMock.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: 'owner@karyaops.id',
        password: hashedPassword,
        fullName: 'Budi Santoso',
        role: Role.OWNER,
        isActive: true,
      });

      await expect(
        authService.login({ email: 'owner@karyaops.id', password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException if user is inactive', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      prismaMock.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: 'owner@karyaops.id',
        password: hashedPassword,
        fullName: 'Budi Santoso',
        role: Role.OWNER,
        isActive: false,
      });

      await expect(
        authService.login({
          email: 'owner@karyaops.id',
          password: 'password123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getMe', () => {
    it('returns user profile when active', async () => {
      const profile = {
        id: 'user-1',
        email: 'owner@karyaops.id',
        fullName: 'Budi Santoso',
        role: Role.OWNER,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      prismaMock.user.findUnique.mockResolvedValue(profile);

      const result = await authService.getMe('user-1');
      expect(result).toEqual(profile);
    });

    it('throws UnauthorizedException when missing or inactive', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      await expect(authService.getMe('missing')).rejects.toThrow(
        UnauthorizedException,
      );

      prismaMock.user.findUnique.mockResolvedValue({ isActive: false });
      await expect(authService.getMe('inactive')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
