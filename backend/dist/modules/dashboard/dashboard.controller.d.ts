import { DashboardService } from './dashboard.service.js';
import { GetMapQueryDto } from './dto/get-map-query.dto.js';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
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
        status: import("../../generated/prisma/enums.js").ProjectStatus;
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
        paymentStatus: import("../../generated/prisma/enums.js").InvoiceStatus;
        pinColor: string;
    }[]>;
}
