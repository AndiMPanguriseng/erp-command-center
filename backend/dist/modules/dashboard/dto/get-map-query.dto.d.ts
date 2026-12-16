import { ProjectStatus } from '../../../generated/prisma/enums.js';
export declare class GetMapQueryDto {
    province?: string;
    city?: string;
    status?: ProjectStatus;
    salesId?: string;
}
