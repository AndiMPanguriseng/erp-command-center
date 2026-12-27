import { ServiceType } from '../../generated/prisma/enums.js';
export interface MepChecklistPresetItem {
    unitTag: string | null;
    label: string;
}
export declare function getMepChecklistPreset(serviceType: ServiceType): MepChecklistPresetItem[];
