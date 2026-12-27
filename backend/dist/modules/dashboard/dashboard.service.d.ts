import { InvoiceStatus, ProjectStatus, ServiceType } from '../../generated/prisma/enums.js';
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
            serviceType: ServiceType;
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
            status: ProjectStatus;
            contractValue: number;
            totalInvoiced: number;
            unbilledAmount: number;
        }[];
    }>;
    getMap(query: GetMapQueryDto): Promise<{
        id: string;
        projectCode: string;
        title: string;
        serviceType: ServiceType;
        unitSummary: string | null;
        status: ProjectStatus;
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
        paymentStatus: InvoiceStatus;
        pinColor: string;
    }[]>;
}
