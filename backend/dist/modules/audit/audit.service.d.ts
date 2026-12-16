import { PrismaService } from '../../prisma/prisma.service.js';
export declare class AuditService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(): import("../../generated/prisma/internal/prismaNamespace.js").PrismaPromise<({
        user: {
            id: string;
            email: string;
            fullName: string;
            role: import("../../generated/prisma/enums.js").Role;
        };
    } & {
        id: string;
        userId: string;
        entityName: string;
        entityId: string;
        action: string;
        oldValue: import("@prisma/client/runtime/client").JsonValue | null;
        newValue: import("@prisma/client/runtime/client").JsonValue | null;
        createdAt: Date;
    })[]>;
}
