import { Role } from '../../generated/prisma/enums.js';
import { AuditService } from './audit.service.js';
export declare class AuditController {
    private readonly auditService;
    constructor(auditService: AuditService);
    findAll(): import("../../generated/prisma/internal/prismaNamespace.js").PrismaPromise<({
        user: {
            id: string;
            email: string;
            fullName: string;
            role: Role;
        };
    } & {
        id: string;
        createdAt: Date;
        entityName: string;
        entityId: string;
        action: string;
        oldValue: import("@prisma/client/runtime/client").JsonValue | null;
        newValue: import("@prisma/client/runtime/client").JsonValue | null;
        userId: string;
    })[]>;
}
