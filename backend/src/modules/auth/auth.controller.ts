import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import {
  AuthenticatedOnly,
  CurrentUser,
  JwtAuthGuard,
  Public,
  type AuthenticatedUser,
} from '../../common/index.js';
import {
  REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_PATH,
} from './auth.constants.js';
import { AuthService, type SessionMeta } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';

function extractCookie(
  cookieHeader: string | undefined,
  name: string,
): string | null {
  if (!cookieHeader) {
    return null;
  }

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const separatorIndex = pair.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }
    const key = pair.slice(0, separatorIndex).trim();
    if (key === name) {
      const rawValue = pair.slice(separatorIndex + 1).trim();
      try {
        return decodeURIComponent(rawValue);
      } catch {
        return rawValue;
      }
    }
  }

  return null;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  private buildRefreshCookieOptions(maxAgeMs?: number): CookieOptions {
    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';

    return {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: REFRESH_COOKIE_PATH,
      ...(maxAgeMs !== undefined ? { maxAge: maxAgeMs } : {}),
    };
  }

  private extractSessionMeta(req: Request): SessionMeta {
    const userAgentHeader = req.headers['user-agent'];
    return {
      userAgent:
        typeof userAgentHeader === 'string' ? userAgentHeader : undefined,
      ipAddress: req.ip,
    };
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(
      dto,
      this.extractSessionMeta(req),
    );

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      this.buildRefreshCookieOptions(this.authService.getRefreshTtlMs()),
    );

    return {
      accessToken: result.accessToken,
      user: result.user,
    };
  }

  @Post('refresh')
  @Public()
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const rawRefreshToken = extractCookie(
      req.headers.cookie,
      REFRESH_COOKIE_NAME,
    );

    if (!rawRefreshToken) {
      throw new UnauthorizedException('Refresh token tidak ditemukan');
    }

    try {
      const result = await this.authService.refresh(
        rawRefreshToken,
        this.extractSessionMeta(req),
      );

      res.cookie(
        REFRESH_COOKIE_NAME,
        result.refreshToken,
        this.buildRefreshCookieOptions(this.authService.getRefreshTtlMs()),
      );

      return {
        accessToken: result.accessToken,
        user: result.user,
      };
    } catch (error) {
      res.clearCookie(REFRESH_COOKIE_NAME, this.buildRefreshCookieOptions());
      throw error;
    }
  }

  @Post('logout')
  @Public()
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const rawRefreshToken = extractCookie(
      req.headers.cookie,
      REFRESH_COOKIE_NAME,
    );
    const result = await this.authService.logout(rawRefreshToken);
    res.clearCookie(REFRESH_COOKIE_NAME, this.buildRefreshCookieOptions());
    return result;
  }

  @Post('logout-all')
  @AuthenticatedOnly()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logoutAll(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.logoutAll(user.id);
    res.clearCookie(REFRESH_COOKIE_NAME, this.buildRefreshCookieOptions());
    return result;
  }

  @Get('me')
  @AuthenticatedOnly()
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getMe(user.id);
  }
}
