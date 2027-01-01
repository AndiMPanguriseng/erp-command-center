import {
  BadRequestException,
  ForbiddenException,
  type ArgumentsHost,
  type CallHandler,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { firstValueFrom, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { Role } from '../generated/prisma/enums.js';
import { HttpExceptionFilter } from './filters/http-exception.filter.js';
import { RolesGuard } from './guards/roles.guard.js';
import { ResponseInterceptor } from './interceptors/response.interceptor.js';

describe('ResponseInterceptor', () => {
  const interceptor = new ResponseInterceptor();
  const mockContext = {} as ExecutionContext;

  it('wraps plain payload into { success: true, data }', async () => {
    const next: CallHandler = { handle: () => of({ id: '1', name: 'Test' }) };
    const result = await firstValueFrom(interceptor.intercept(mockContext, next));
    expect(result).toEqual({ success: true, data: { id: '1', name: 'Test' } });
  });

  it('unwraps { data, meta } into { success: true, data, meta }', async () => {
    const next: CallHandler = {
      handle: () => of({ data: [1, 2], meta: { total: 2 } }),
    };
    const result = await firstValueFrom(interceptor.intercept(mockContext, next));
    expect(result).toEqual({
      success: true,
      data: [1, 2],
      meta: { total: 2 },
    });
  });

  it('does not double-wrap responses that already have success boolean', async () => {
    const existing = { success: true, data: { ok: true } };
    const next: CallHandler = { handle: () => of(existing) };
    const result = await firstValueFrom(interceptor.intercept(mockContext, next));
    expect(result).toEqual(existing);
  });
});

describe('HttpExceptionFilter', () => {
  const filter = new HttpExceptionFilter();

  function createHost() {
    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    const host = {
      switchToHttp: () => ({
        getResponse: () => ({ status }),
      }),
    } as unknown as ArgumentsHost;
    return { host, status, json };
  }

  it('formats HttpException with string message', () => {
    const { host, status, json } = createHost();
    filter.catch(new BadRequestException('Invalid input'), host);
    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      statusCode: 400,
      message: 'Invalid input',
    });
  });

  it('formats HttpException with validation array message', () => {
    const { host, status, json } = createHost();
    filter.catch(
      new BadRequestException(['email must be an email', 'password required']),
      host,
    );
    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      statusCode: 400,
      message: 'email must be an email, password required',
    });
  });

  it('formats generic Error as 500 Internal server error', () => {
    const { host, status, json } = createHost();
    filter.catch(new Error('Unexpected crash'), host);
    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      success: false,
      statusCode: 500,
      message: 'Internal server error',
    });
  });
});

describe('RolesGuard', () => {
  function createContext(role?: Role): ExecutionContext {
    return {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({
          user: role ? { id: 'u1', email: 'a@b.c', fullName: 'A', role, isActive: true } : undefined,
        }),
      }),
    } as unknown as ExecutionContext;
  }

  function createReflector(metadata: {
    roles?: Role[];
    isPublic?: boolean;
    allowAuthenticated?: boolean;
  }): Reflector {
    return {
      getAllAndOverride: vi.fn((key: string) => {
        if (key === 'roles') return metadata.roles;
        if (key === 'isPublic') return metadata.isPublic;
        if (key === 'allowAuthenticated') return metadata.allowAuthenticated;
        return undefined;
      }),
    } as unknown as Reflector;
  }

  it('denies routes with no @Roles metadata (deny by default)', () => {
    const guard = new RolesGuard(createReflector({}));
    expect(() => guard.canActivate(createContext(Role.OWNER))).toThrow(
      ForbiddenException,
    );
  });

  it('allows matching role', () => {
    const guard = new RolesGuard(
      createReflector({ roles: [Role.OWNER, Role.SALES] }),
    );
    expect(guard.canActivate(createContext(Role.SALES))).toBe(true);
  });

  it('allows @Public routes without a user', () => {
    const guard = new RolesGuard(createReflector({ isPublic: true }));
    expect(guard.canActivate(createContext())).toBe(true);
  });

  it('allows @AuthenticatedOnly routes for any authenticated role', () => {
    const guard = new RolesGuard(createReflector({ allowAuthenticated: true }));
    expect(guard.canActivate(createContext(Role.FIELD_STAFF))).toBe(true);
    expect(() => guard.canActivate(createContext())).toThrow(ForbiddenException);
  });

  it('throws ForbiddenException for disallowed role or missing user', () => {
    const guard = new RolesGuard(createReflector({ roles: [Role.OWNER] }));
    expect(() => guard.canActivate(createContext(Role.FIELD_STAFF))).toThrow(
      ForbiddenException,
    );
    expect(() => guard.canActivate(createContext())).toThrow(ForbiddenException);
  });
});
