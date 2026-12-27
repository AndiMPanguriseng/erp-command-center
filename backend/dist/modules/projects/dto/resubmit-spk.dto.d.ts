import { ServiceType } from '../../../generated/prisma/enums.js';
import { ProjectChecklistItemInputDto } from './create-project.dto.js';
export declare class ResubmitSpkDto {
    serviceType?: ServiceType;
    title?: string;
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
