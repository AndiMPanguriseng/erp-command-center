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
        pendingApprovalSummary: {
            contractsCount: number;
            contractsValue: number;
            spkCount: number;
            spkValue: number;
            totalHeldValue: number;
        };
        serviceTypeBreakdown: {
            installation: {
                count: number;
                revenue: number;
                realProfit: number;
            };
            preventiveMaintenance: {
                count: number;
                revenue: number;
                realProfit: number;
            };
        };
        burnRateAlerts: {
            projectId: string;
            projectCode: string;
            title: string;
            clientName: string;
            serviceType: import("../../generated/prisma/enums.js").ServiceType;
            progressPercent: number;
            estimatedCost: number;
            approvedExpenses: number;
            absorptionPercent: number;
        }[];
        unbilledRevenueTotal: number;
        unbilledProjects: {
            projectId: string;
            projectCode: string;
            title: string;
            clientName: string;
            progressPercent: number;
            status: import("../../generated/prisma/enums.js").ProjectStatus;
            contractValue: number;
            totalInvoiced: number;
            unbilledAmount: number;
        }[];
    }>;
    getMap(query: GetMapQueryDto): Promise<{
        id: string;
        projectCode: string;
        title: string;
        serviceType: import("../../generated/prisma/enums.js").ServiceType;
        unitSummary: string | null;
        status: import("../../generated/prisma/enums.js").ProjectStatus;
        province: string | null;
        city: string | null;
        locationAddress: string | null;
        latitude: number | null;
        longitude: number | null;
        deadline: Date | null;
        progressPercent: number;
        checklistSummary: {
            total: number;
            completed: number;
        };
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
        budgetAbsorptionPercent: number;
        realNetProfit: number;
        paymentStatus: import("../../generated/prisma/enums.js").InvoiceStatus;
        pinColor: string;
    }[]>;
}
