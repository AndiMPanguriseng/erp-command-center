import { ProjectStatus } from '../../../generated/prisma/enums.js';
export declare class GetProjectsQueryDto {
    status?: ProjectStatus;
    clientId?: string;
}
