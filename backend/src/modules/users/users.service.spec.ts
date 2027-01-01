import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Role } from '../../generated/prisma/enums.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let usersService: UsersService;
  let prismaMock: {
    user: {
      findMany: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(() => {
    prismaMock = {
      user: {
        findMany: vi.fn().mockResolvedValue([]),
      },
    };
    usersService = new UsersService(prismaMock as unknown as PrismaService);
  });

  it('queries active users without role filter and never selects password', async () => {
    await usersService.findAll({});

    expect(prismaMock.user.findMany).toHaveBeenCalledWith({
      where: { isActive: true },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { fullName: 'asc' },
    });
  });

  it('filters by role when role query param is provided', async () => {
    await usersService.findAll({ role: Role.FIELD_STAFF });

    expect(prismaMock.user.findMany).toHaveBeenCalledWith({
      where: { isActive: true, role: Role.FIELD_STAFF },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { fullName: 'asc' },
    });
  });
});
