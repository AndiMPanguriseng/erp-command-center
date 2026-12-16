import { InvoiceStatus, ProjectStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { GetMapQueryDto } from './dto/get-map-query.dto.js';
export declare class DashboardService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getSummary(): Promise<{
        totalRevenue: number;
        realNetProfit: number;
        pendingReceivables: number;
        activeProjectsCount: number;
        profitComparisonChart: {
            projectId: string;
            projectCode: string;
            title: string;
            estimatedProfit: number;
            realProfit: number;
        }[];
    }>;
    getMap(query: GetMapQueryDto): Promise<{
        id: string;
        projectCode: string;
        title: string;
        status: ProjectStatus;
        province: string | null;
        city: string | null;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        deadline: Date | null;
        progressPercent: number;
        clientId: string;
        clientName: string;
        salesId: string;
        salesName: string;
        fieldLeadId: string | null;
        fieldLeadName: string | null;
        latestPhotoUrl: string | null;
        contractValue: number;
        estimatedCost: number;
        approvedExpenses: number;
        realNetProfit: number;
        paymentStatus: InvoiceStatus;
        pinColor: string;
    }[]>;
}
