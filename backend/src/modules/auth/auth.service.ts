import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import type { JwtPayload } from '../../common/interfaces/authenticated-user.interface.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { LoginDto } from './dto/login.dto.js';

const BCRYPT_ROUNDS = 10;
const LOGIN_FAILED_MESSAGE = 'Email atau password salah';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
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

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isActive: user.isActive,
      },
    };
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
