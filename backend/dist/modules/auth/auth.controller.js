var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UnauthorizedException, UseGuards, } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthenticatedOnly, CurrentUser, JwtAuthGuard, Public, } from '../../common/index.js';
import { REFRESH_COOKIE_NAME, REFRESH_COOKIE_PATH, } from './auth.constants.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
function extractCookie(cookieHeader, name) {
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
            }
            catch {
                return rawValue;
            }
        }
    }
    return null;
}
let AuthController = class AuthController {
    authService;
    configService;
    constructor(authService, configService) {
        this.authService = authService;
        this.configService = configService;
    }
    buildRefreshCookieOptions(maxAgeMs) {
        const isProduction = this.configService.get('NODE_ENV') === 'production';
        return {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'lax',
            path: REFRESH_COOKIE_PATH,
            ...(maxAgeMs !== undefined ? { maxAge: maxAgeMs } : {}),
        };
    }
    extractSessionMeta(req) {
        const userAgentHeader = req.headers['user-agent'];
        return {
            userAgent: typeof userAgentHeader === 'string' ? userAgentHeader : undefined,
            ipAddress: req.ip,
        };
    }
    async login(dto, req, res) {
        const result = await this.authService.login(dto, this.extractSessionMeta(req));
        res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, this.buildRefreshCookieOptions(this.authService.getRefreshTtlMs()));
        return {
            accessToken: result.accessToken,
            user: result.user,
        };
    }
    async refresh(req, res) {
        const rawRefreshToken = extractCookie(req.headers.cookie, REFRESH_COOKIE_NAME);
        if (!rawRefreshToken) {
            throw new UnauthorizedException('Refresh token tidak ditemukan');
        }
        try {
            const result = await this.authService.refresh(rawRefreshToken, this.extractSessionMeta(req));
            res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, this.buildRefreshCookieOptions(this.authService.getRefreshTtlMs()));
            return {
                accessToken: result.accessToken,
                user: result.user,
            };
        }
        catch (error) {
            res.clearCookie(REFRESH_COOKIE_NAME, this.buildRefreshCookieOptions());
            throw error;
        }
    }
    async logout(req, res) {
        const rawRefreshToken = extractCookie(req.headers.cookie, REFRESH_COOKIE_NAME);
        const result = await this.authService.logout(rawRefreshToken);
        res.clearCookie(REFRESH_COOKIE_NAME, this.buildRefreshCookieOptions());
        return result;
    }
    async logoutAll(user, res) {
        const result = await this.authService.logoutAll(user.id);
        res.clearCookie(REFRESH_COOKIE_NAME, this.buildRefreshCookieOptions());
        return result;
    }
    getMe(user) {
        return this.authService.getMe(user.id);
    }
};
__decorate([
    Post('login'),
    Public(),
    HttpCode(HttpStatus.OK),
    __param(0, Body()),
    __param(1, Req()),
    __param(2, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [LoginDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    Post('refresh'),
    Public(),
    HttpCode(HttpStatus.OK),
    __param(0, Req()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    Post('logout'),
    Public(),
    HttpCode(HttpStatus.OK),
    __param(0, Req()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
__decorate([
    Post('logout-all'),
    AuthenticatedOnly(),
    UseGuards(JwtAuthGuard),
    HttpCode(HttpStatus.OK),
    __param(0, CurrentUser()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logoutAll", null);
__decorate([
    Get('me'),
    AuthenticatedOnly(),
    UseGuards(JwtAuthGuard),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "getMe", null);
AuthController = __decorate([
    Controller('auth'),
    __metadata("design:paramtypes", [AuthService,
        ConfigService])
], AuthController);
export { AuthController };
