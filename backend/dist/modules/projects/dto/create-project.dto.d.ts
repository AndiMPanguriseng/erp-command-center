import { ServiceType } from '../../../generated/prisma/enums.js';
export declare class ProjectChecklistItemInputDto {
    unitTag?: string;
    label: string;
}
export declare class CreateProjectDto {
    contractId?: string;
    clientId?: string;
    fieldLeadId?: string;
    serviceType?: ServiceType;
    title: string;
    unitSummary?: string;
    checklistItems?: ProjectChecklistItemInputDto[];
    contractValue?: number;
    estimatedCost?: number;
    locationAddress?: string;
    province?: string;
    city?: string;
    latitude?: number;
    longitude?: number;
    startDate?: string;
    deadline?: string;
}
