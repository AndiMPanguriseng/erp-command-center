import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import type { AuthenticatedUser } from '../src/common/index.js';
import { Prisma } from '../src/generated/prisma/client.js';
import {
  ClientType,
  ContractStatus,
  ExpenseStatus,
  InvoiceStatus,
  ProjectStatus,
  QuotationStatus,
  Role,
  ServiceType,
} from '../src/generated/prisma/enums.js';
import { AuditService } from '../src/modules/audit/audit.service.js';
import { ClientsService } from '../src/modules/clients/clients.service.js';
import { ContractsService } from '../src/modules/contracts/contracts.service.js';
import { DashboardService } from '../src/modules/dashboard/dashboard.service.js';
import { ExpensesService } from '../src/modules/expenses/expenses.service.js';
import { FinanceService } from '../src/modules/finance/finance.service.js';
import { ProjectsService } from '../src/modules/projects/projects.service.js';
import { QuotationsService } from '../src/modules/quotations/quotations.service.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';

// ---------------------------------------------------------------------------
// Actors across all 4 RBAC roles (+ secondary Sales & Field Staff for IDOR)
// ---------------------------------------------------------------------------

const OWNER: AuthenticatedUser = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'owner@karyaops.id',
  fullName: 'Budi Santoso (Owner)',
  role: Role.OWNER,
  isActive: true,
};

const SALES_A: AuthenticatedUser = {
  id: '00000000-0000-4000-8000-000000000002',
  email: 'sales.a@karyaops.id',
  fullName: 'Rina Sales A',
  role: Role.SALES,
  isActive: true,
};

const SALES_B: AuthenticatedUser = {
  id: '00000000-0000-4000-8000-000000000003',
  email: 'sales.b@karyaops.id',
  fullName: 'Doni Sales B',
  role: Role.SALES,
  isActive: true,
};

const FIELD_A: AuthenticatedUser = {
  id: '00000000-0000-4000-8000-000000000004',
  email: 'field.a@karyaops.id',
  fullName: 'Andi Teknisi A',
  role: Role.FIELD_STAFF,
  isActive: true,
};

const FIELD_B: AuthenticatedUser = {
  id: '00000000-0000-4000-8000-000000000005',
  email: 'field.b@karyaops.id',
  fullName: 'Eko Teknisi B',
  role: Role.FIELD_STAFF,
  isActive: true,
};

const FIELD_INACTIVE: AuthenticatedUser = {
  id: '00000000-0000-4000-8000-000000000006',
  email: 'field.inactive@karyaops.id',
  fullName: 'Tono Resign',
  role: Role.FIELD_STAFF,
  isActive: false,
};

const FINANCE: AuthenticatedUser = {
  id: '00000000-0000-4000-8000-000000000007',
  email: 'finance@karyaops.id',
  fullName: 'Siti Finance',
  role: Role.FINANCE,
  isActive: true,
};

// ---------------------------------------------------------------------------
// Stateful in-memory Prisma double that executes real multi-module services
// end-to-end without touching a live database.
// ---------------------------------------------------------------------------

interface StoredClient {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string | null;
  address: string | null;
  type: ClientType;
  assignedSalesId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface StoredQuotation {
  id: string;
  quotationCode: string;
  clientId: string;
  salesId: string;
  title: string;
  scopeOfWork: string;
  totalAmount: Prisma.Decimal;
  status: QuotationStatus;
  validUntil: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface StoredContract {
  id: string;
  contractNumber: string;
  quotationId: string;
  clientId: string;
  termsAndCond: string;
  totalValue: Prisma.Decimal;
  status: ContractStatus;
  approvedById: string | null;
  approvedAt: Date | null;
  signedDocUrl: string | null;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface StoredProject {
  id: string;
  projectCode: string;
  clientId: string;
  contractId: string | null;
  fieldLeadId: string | null;
  title: string;
  serviceType: ServiceType;
  unitSummary: string | null;
  contractValue: Prisma.Decimal;
  estimatedCost: Prisma.Decimal;
  progressPercent: number;
  status: ProjectStatus;
  locationAddress: string | null;
  province: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  startDate: Date | null;
  deadline: Date | null;
  checklistItems: {
    id: string;
    projectId: string;
    label: string;
    isChecked: boolean;
    sortOrder: number;
    checkedAt: Date | null;
    checkedById: string | null;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

interface StoredProjectLog {
  id: string;
  projectId: string;
  fieldStaffId: string;
  progressPercent: number;
  notes: string;
  photoUrl: string | null;
  createdAt: Date;
}

interface StoredExpense {
  id: string;
  projectId: string;
  submittedById: string;
  category: string;
  description: string;
  amount: Prisma.Decimal;
  receiptUrl: string | null;
  status: ExpenseStatus;
  approvedById: string | null;
  rejectionReason: string | null;
  expenseDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface StoredInvoice {
  id: string;
  invoiceNumber: string;
  projectId: string;
  amount: Prisma.Decimal;
  dueDate: Date;
  status: InvoiceStatus;
  createdAt: Date;
  updatedAt: Date;
}

interface StoredPayment {
  id: string;
  invoiceId: string;
  amountPaid: Prisma.Decimal;
  paymentDate: Date;
  method: string;
  proofUrl: string | null;
  verifiedById: string;
  createdAt: Date;
}

interface StoredAuditLog {
  id: string;
  userId: string;
  entityName: string;
  entityId: string;
  action: string;
  oldValue: unknown;
  newValue: unknown;
  createdAt: Date;
}

function createInMemoryWorkflowHarness() {
  let idCounter = 100;
  let tick = 1_760_000_000_000;

  const nextUuid = () => {
    idCounter += 1;
    return `11111111-1111-4111-8111-${String(idCounter).padStart(12, '0')}`;
  };
  const nextDate = () => {
    tick += 1000;
    return new Date(tick);
  };

  const users: AuthenticatedUser[] = [
    OWNER,
    SALES_A,
    SALES_B,
    FIELD_A,
    FIELD_B,
    FIELD_INACTIVE,
    FINANCE,
  ];
  const clients: StoredClient[] = [];
  const quotations: StoredQuotation[] = [];
  const contracts: StoredContract[] = [];
  const projects: StoredProject[] = [];
  const projectLogs: StoredProjectLog[] = [];
  const expenses: StoredExpense[] = [];
  const invoices: StoredInvoice[] = [];
  const payments: StoredPayment[] = [];
  const auditLogs: StoredAuditLog[] = [];

  const getUser = (id: string | null) =>
    id ? (users.find((u) => u.id === id) ?? null) : null;

  const hydrateClient = (client: StoredClient) => ({
    ...client,
    assignedSales: getUser(client.assignedSalesId)!,
    _count: {
      quotations: quotations.filter((q) => q.clientId === client.id).length,
      contracts: contracts.filter((c) => c.clientId === client.id).length,
      projects: projects.filter((p) => p.clientId === client.id).length,
    },
  });

  const hydrateQuotation = (q: StoredQuotation) => ({
    ...q,
    client: hydrateClient(clients.find((c) => c.id === q.clientId)!),
    sales: getUser(q.salesId)!,
    contract: contracts.find((c) => c.quotationId === q.id) ?? null,
  });

  const hydrateContract = (c: StoredContract) => ({
    ...c,
    quotation: hydrateQuotation(quotations.find((q) => q.id === c.quotationId)!),
    client: hydrateClient(clients.find((cl) => cl.id === c.clientId)!),
    approvedBy: getUser(c.approvedById),
    project: projects.find((p) => p.contractId === c.id) ?? null,
  });

  const hydratePayment = (p: StoredPayment) => {
    const inv = invoices.find((i) => i.id === p.invoiceId)!;
    return {
      ...p,
      verifiedBy: getUser(p.verifiedById)!,
      invoice: {
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        status: inv.status,
        amount: inv.amount,
        dueDate: inv.dueDate,
      },
    };
  };

  const hydrateInvoice = (inv: StoredInvoice) => {
    const proj = projects.find((p) => p.id === inv.projectId)!;
    const cl = clients.find((c) => c.id === proj.clientId)!;
    return {
      ...inv,
      project: {
        ...proj,
        client: hydrateClient(cl),
      },
      payments: payments
        .filter((p) => p.invoiceId === inv.id)
        .sort((a, b) => b.paymentDate.getTime() - a.paymentDate.getTime())
        .map(hydratePayment),
    };
  };

  const hydrateExpense = (exp: StoredExpense) => {
    const proj = projects.find((p) => p.id === exp.projectId)!;
    const cl = clients.find((c) => c.id === proj.clientId)!;
    return {
      ...exp,
      project: {
        ...proj,
        client: hydrateClient(cl),
      },
      submittedBy: getUser(exp.submittedById)!,
      approvedBy: getUser(exp.approvedById),
    };
  };

  const hydrateProject = (
    proj: StoredProject,
    options?: { approvedExpensesOnly?: boolean; photoLogsOnly?: boolean },
  ) => {
    const cl = clients.find((c) => c.id === proj.clientId)!;
    const ctr = proj.contractId
      ? (contracts.find((c) => c.id === proj.contractId) ?? null)
      : null;
    const logs = projectLogs
      .filter(
        (l) =>
          l.projectId === proj.id &&
          (!options?.photoLogsOnly || l.photoUrl !== null),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((l) => ({ ...l, fieldStaff: getUser(l.fieldStaffId)! }));
    const projExpenses = expenses
      .filter(
        (e) =>
          e.projectId === proj.id &&
          (!options?.approvedExpensesOnly ||
            e.status === ExpenseStatus.APPROVED),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(hydrateExpense);
    const projInvoices = invoices
      .filter((i) => i.projectId === proj.id)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(hydrateInvoice);

    return {
      ...proj,
      client: hydrateClient(cl),
      contract: ctr ? hydrateContract(ctr) : null,
      fieldLead: getUser(proj.fieldLeadId),
      checklistItems: proj.checklistItems,
      logs,
      expenses: projExpenses,
      invoices: projInvoices,
      _count: {
        logs: projectLogs.filter((l) => l.projectId === proj.id).length,
        expenses: expenses.filter((e) => e.projectId === proj.id).length,
        invoices: invoices.filter((i) => i.projectId === proj.id).length,
      },
    };
  };

  const prismaBase = {
    $queryRaw: async (
      strings: TemplateStringsArray,
      ...values: unknown[]
    ): Promise<unknown[]> => {
      const sql = strings.join('?').toLowerCase();
      const targetId = values[0];
      if (sql.includes('from projects')) {
        const proj = projects.find((p) => p.id === targetId);
        return proj ? [{ id: proj.id }] : [];
      }
      if (sql.includes('from invoices')) {
        const inv = invoices.find((i) => i.id === targetId);
        return inv ? [{ id: inv.id }] : [];
      }
      return [];
    },

    user: {
      findUnique: async (args: { where: { id: string } }) =>
        getUser(args.where.id),
    },

    client: {
      findMany: async (args?: {
        where?: { type?: ClientType; assignedSalesId?: string };
      }) =>
        clients
          .filter((c) => {
            if (args?.where?.type && c.type !== args.where.type) return false;
            if (
              args?.where?.assignedSalesId &&
              c.assignedSalesId !== args.where.assignedSalesId
            ) {
              return false;
            }
            return true;
          })
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .map(hydrateClient),

      findUnique: async (args: { where: { id: string } }) => {
        const found = clients.find((c) => c.id === args.where.id);
        return found ? hydrateClient(found) : null;
      },

      create: async (args: {
        data: Omit<StoredClient, 'id' | 'createdAt' | 'updatedAt'>;
      }) => {
        const now = nextDate();
        const created: StoredClient = {
          id: nextUuid(),
          ...args.data,
          createdAt: now,
          updatedAt: now,
        };
        clients.push(created);
        return hydrateClient(created);
      },

      updateMany: async (args: {
        where: { id?: string; type?: ClientType };
        data: Partial<StoredClient>;
      }) => {
        let count = 0;
        for (const cl of clients) {
          if (args.where.id && cl.id !== args.where.id) continue;
          if (args.where.type && cl.type !== args.where.type) continue;
          Object.assign(cl, args.data, { updatedAt: nextDate() });
          count += 1;
        }
        return { count };
      },
    },

    quotation: {
      findFirst: async (args?: {
        where?: {
          id?: string;
          salesId?: string;
          quotationCode?: { startsWith?: string };
        };
        orderBy?: { quotationCode?: 'desc' | 'asc' };
      }) => {
        const matched = quotations.filter((q) => {
          if (args?.where?.id && q.id !== args.where.id) return false;
          if (args?.where?.salesId && q.salesId !== args.where.salesId) {
            return false;
          }
          if (
            args?.where?.quotationCode?.startsWith &&
            !q.quotationCode.startsWith(args.where.quotationCode.startsWith)
          ) {
            return false;
          }
          return true;
        });
        if (args?.orderBy?.quotationCode === 'desc') {
          matched.sort((a, b) =>
            b.quotationCode.localeCompare(a.quotationCode),
          );
        }
        return matched[0] ? hydrateQuotation(matched[0]) : null;
      },

      findUnique: async (args: { where: { id: string } }) => {
        const found = quotations.find((q) => q.id === args.where.id);
        return found ? hydrateQuotation(found) : null;
      },

      findUniqueOrThrow: async (args: { where: { id: string } }) => {
        const found = quotations.find((q) => q.id === args.where.id);
        if (!found) throw new Error('Quotation not found');
        return hydrateQuotation(found);
      },

      findMany: async (args?: {
        where?: { status?: QuotationStatus; salesId?: string; clientId?: string };
      }) =>
        quotations
          .filter((q) => {
            if (args?.where?.status && q.status !== args.where.status) {
              return false;
            }
            if (args?.where?.salesId && q.salesId !== args.where.salesId) {
              return false;
            }
            if (args?.where?.clientId && q.clientId !== args.where.clientId) {
              return false;
            }
            return true;
          })
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .map(hydrateQuotation),

      create: async (args: {
        data: Omit<StoredQuotation, 'id' | 'createdAt' | 'updatedAt'>;
      }) => {
        const now = nextDate();
        const created: StoredQuotation = {
          id: nextUuid(),
          ...args.data,
          createdAt: now,
          updatedAt: now,
        };
        quotations.push(created);
        return hydrateQuotation(created);
      },

      update: async (args: {
        where: { id: string };
        data: Partial<StoredQuotation>;
      }) => {
        const found = quotations.find((q) => q.id === args.where.id);
        if (!found) throw new Error('Quotation not found');
        Object.assign(found, args.data, { updatedAt: nextDate() });
        return hydrateQuotation(found);
      },

      updateMany: async (args: {
        where: { id?: string; status?: QuotationStatus };
        data: Partial<StoredQuotation>;
      }) => {
        let count = 0;
        for (const q of quotations) {
          if (args.where.id && q.id !== args.where.id) continue;
          if (args.where.status && q.status !== args.where.status) continue;
          Object.assign(q, args.data, { updatedAt: nextDate() });
          count += 1;
        }
        return { count };
      },
    },

    contract: {
      findFirst: async (args?: {
        where?: { contractNumber?: { startsWith?: string } };
      }) => {
        const prefix = args?.where?.contractNumber?.startsWith;
        const matched = contracts
          .filter((c) => !prefix || c.contractNumber.startsWith(prefix))
          .sort((a, b) => b.contractNumber.localeCompare(a.contractNumber));
        return matched[0] ? hydrateContract(matched[0]) : null;
      },

      findUnique: async (args: { where: { id: string } }) => {
        const found = contracts.find((c) => c.id === args.where.id);
        return found ? hydrateContract(found) : null;
      },

      findUniqueOrThrow: async (args: { where: { id: string } }) => {
        const found = contracts.find((c) => c.id === args.where.id);
        if (!found) throw new Error('Contract not found');
        return hydrateContract(found);
      },

      findMany: async (args?: {
        where?: {
          status?: ContractStatus;
          quotation?: { salesId?: string };
        };
      }) =>
        contracts
          .filter((c) => {
            if (args?.where?.status && c.status !== args.where.status) {
              return false;
            }
            if (args?.where?.quotation?.salesId) {
              const q = quotations.find((item) => item.id === c.quotationId);
              if (q?.salesId !== args.where.quotation.salesId) return false;
            }
            return true;
          })
          .map(hydrateContract),

      create: async (args: {
        data: {
          contractNumber: string;
          quotationId: string;
          clientId: string;
          termsAndCond: string;
          totalValue: Prisma.Decimal;
          status: ContractStatus;
        };
      }) => {
        const now = nextDate();
        const created: StoredContract = {
          id: nextUuid(),
          ...args.data,
          approvedById: null,
          approvedAt: null,
          signedDocUrl: null,
          rejectionReason: null,
          createdAt: now,
          updatedAt: now,
        };
        contracts.push(created);
        return hydrateContract(created);
      },

      updateMany: async (args: {
        where: { id?: string; status?: ContractStatus };
        data: Partial<StoredContract>;
      }) => {
        let count = 0;
        for (const c of contracts) {
          if (args.where.id && c.id !== args.where.id) continue;
          if (args.where.status && c.status !== args.where.status) continue;
          Object.assign(c, args.data, { updatedAt: nextDate() });
          count += 1;
        }
        return { count };
      },
    },

    project: {
      findFirst: async (args?: {
        where?: { projectCode?: { startsWith?: string } };
      }) => {
        const prefix = args?.where?.projectCode?.startsWith;
        const matched = projects
          .filter((p) => !prefix || p.projectCode.startsWith(prefix))
          .sort((a, b) => b.projectCode.localeCompare(a.projectCode));
        return matched[0] ? hydrateProject(matched[0]) : null;
      },

      findUnique: async (args: { where: { id: string } }) => {
        const found = projects.find((p) => p.id === args.where.id);
        return found ? hydrateProject(found) : null;
      },

      findUniqueOrThrow: async (args: { where: { id: string } }) => {
        const found = projects.find((p) => p.id === args.where.id);
        if (!found) throw new Error('Project not found');
        return hydrateProject(found);
      },

      findMany: async (args?: {
        where?: {
          status?:
            | ProjectStatus
            | { not?: ProjectStatus; notIn?: ProjectStatus[] };
          clientId?: string;
          fieldLeadId?: string;
          province?: { equals: string; mode?: string };
          city?: { equals: string; mode?: string };
          client?: { assignedSalesId?: string };
        };
        select?: {
          expenses?: { where?: { status?: ExpenseStatus } };
        };
        include?: {
          logs?: { where?: { photoUrl?: { not: null } } };
        };
      }) => {
        const approvedExpensesOnly =
          args?.select?.expenses?.where?.status === ExpenseStatus.APPROVED;
        const photoLogsOnly = Boolean(
          args?.include?.logs?.where?.photoUrl?.not === null,
        );

        return projects
          .filter((p) => {
            const st = args?.where?.status;
            if (typeof st === 'string' && p.status !== st) return false;
            if (st && typeof st === 'object') {
              if (st.not && p.status === st.not) return false;
              if (st.notIn && st.notIn.includes(p.status)) return false;
            }
            if (args?.where?.clientId && p.clientId !== args.where.clientId) {
              return false;
            }
            if (
              args?.where?.fieldLeadId &&
              p.fieldLeadId !== args.where.fieldLeadId
            ) {
              return false;
            }
            if (args?.where?.province?.equals) {
              if (
                (p.province ?? '').toLowerCase() !==
                args.where.province.equals.toLowerCase()
              ) {
                return false;
              }
            }
            if (args?.where?.city?.equals) {
              if (
                (p.city ?? '').toLowerCase() !==
                args.where.city.equals.toLowerCase()
              ) {
                return false;
              }
            }
            if (args?.where?.client?.assignedSalesId) {
              const cl = clients.find((c) => c.id === p.clientId);
              if (cl?.assignedSalesId !== args.where.client.assignedSalesId) {
                return false;
              }
            }
            return true;
          })
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .map((p) =>
            hydrateProject(p, { approvedExpensesOnly, photoLogsOnly }),
          );
      },

      create: async (args: {
        data: {
          projectCode: string;
          clientId: string;
          contractId: string | null;
          fieldLeadId?: string | null;
          title: string;
          serviceType?: ServiceType;
          unitSummary?: string | null;
          contractValue: Prisma.Decimal;
          estimatedCost: Prisma.Decimal;
          status: ProjectStatus;
          locationAddress: string | null;
          province: string | null;
          city: string | null;
          latitude: number | null;
          longitude: number | null;
          startDate: Date | null;
          deadline: Date | null;
          checklistItems?: {
            create?: {
              label: string;
              sortOrder?: number;
              isChecked?: boolean;
            }[];
          };
        };
      }) => {
        const now = nextDate();
        const projectId = nextUuid();
        const created: StoredProject = {
          id: projectId,
          projectCode: args.data.projectCode,
          clientId: args.data.clientId,
          contractId: args.data.contractId,
          fieldLeadId: args.data.fieldLeadId ?? null,
          title: args.data.title,
          serviceType: args.data.serviceType ?? ServiceType.INSTALLATION,
          unitSummary: args.data.unitSummary ?? null,
          contractValue: args.data.contractValue,
          estimatedCost: args.data.estimatedCost,
          progressPercent: 0,
          status: args.data.status,
          locationAddress: args.data.locationAddress,
          province: args.data.province,
          city: args.data.city,
          latitude: args.data.latitude,
          longitude: args.data.longitude,
          startDate: args.data.startDate,
          deadline: args.data.deadline,
          checklistItems: (args.data.checklistItems?.create ?? []).map(
            (item, idx) => ({
              id: nextUuid(),
              projectId,
              label: item.label,
              isChecked: item.isChecked ?? false,
              sortOrder: item.sortOrder ?? idx,
              checkedAt: null,
              checkedById: null,
            }),
          ),
          createdAt: now,
          updatedAt: now,
        };
        projects.push(created);
        return hydrateProject(created);
      },

      update: async (args: {
        where: { id: string };
        data: Partial<StoredProject>;
      }) => {
        const found = projects.find((p) => p.id === args.where.id);
        if (!found) throw new Error('Project not found');
        Object.assign(found, args.data, { updatedAt: nextDate() });
        return hydrateProject(found);
      },

      updateMany: async (args: {
        where: {
          id?: string;
          status?: ProjectStatus;
          fieldLeadId?: string | null;
        };
        data: Partial<StoredProject>;
      }) => {
        let count = 0;
        for (const p of projects) {
          if (args.where.id && p.id !== args.where.id) continue;
          if (args.where.status && p.status !== args.where.status) continue;
          if (
            args.where.fieldLeadId !== undefined &&
            p.fieldLeadId !== args.where.fieldLeadId
          ) {
            continue;
          }
          Object.assign(p, args.data, { updatedAt: nextDate() });
          count += 1;
        }
        return { count };
      },
    },

    projectLog: {
      create: async (args: {
        data: Omit<StoredProjectLog, 'id' | 'createdAt'>;
      }) => {
        const created: StoredProjectLog = {
          id: nextUuid(),
          ...args.data,
          createdAt: nextDate(),
        };
        projectLogs.push(created);
        return {
          ...created,
          fieldStaff: getUser(created.fieldStaffId)!,
        };
      },
    },

    expense: {
      findUnique: async (args: { where: { id: string } }) => {
        const found = expenses.find((e) => e.id === args.where.id);
        return found ? hydrateExpense(found) : null;
      },

      findUniqueOrThrow: async (args: { where: { id: string } }) => {
        const found = expenses.find((e) => e.id === args.where.id);
        if (!found) throw new Error('Expense not found');
        return hydrateExpense(found);
      },

      findMany: async (args?: {
        where?: {
          status?: ExpenseStatus;
          projectId?: string;
          submittedById?: string;
        };
      }) =>
        expenses
          .filter((e) => {
            if (args?.where?.status && e.status !== args.where.status) {
              return false;
            }
            if (args?.where?.projectId && e.projectId !== args.where.projectId) {
              return false;
            }
            if (
              args?.where?.submittedById &&
              e.submittedById !== args.where.submittedById
            ) {
              return false;
            }
            return true;
          })
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .map(hydrateExpense),

      create: async (args: {
        data: {
          projectId: string;
          submittedById: string;
          category: string;
          description: string;
          amount: Prisma.Decimal;
          receiptUrl: string | null;
          status: ExpenseStatus;
          expenseDate: Date;
        };
      }) => {
        const now = nextDate();
        const created: StoredExpense = {
          id: nextUuid(),
          ...args.data,
          approvedById: null,
          rejectionReason: null,
          createdAt: now,
          updatedAt: now,
        };
        expenses.push(created);
        return hydrateExpense(created);
      },

      updateMany: async (args: {
        where: { id?: string; status?: ExpenseStatus };
        data: Partial<StoredExpense>;
      }) => {
        let count = 0;
        for (const e of expenses) {
          if (args.where.id && e.id !== args.where.id) continue;
          if (args.where.status && e.status !== args.where.status) continue;
          Object.assign(e, args.data, { updatedAt: nextDate() });
          count += 1;
        }
        return { count };
      },
    },

    invoice: {
      findFirst: async (args?: {
        where?: { invoiceNumber?: { startsWith?: string } };
      }) => {
        const prefix = args?.where?.invoiceNumber?.startsWith;
        const matched = invoices
          .filter((i) => !prefix || i.invoiceNumber.startsWith(prefix))
          .sort((a, b) => b.invoiceNumber.localeCompare(a.invoiceNumber));
        return matched[0] ? hydrateInvoice(matched[0]) : null;
      },

      findUnique: async (args: { where: { id: string } }) => {
        const found = invoices.find((i) => i.id === args.where.id);
        return found ? hydrateInvoice(found) : null;
      },

      findMany: async (args?: {
        where?: {
          projectId?: string;
          status?: InvoiceStatus | { in?: InvoiceStatus[] };
        };
      }) =>
        invoices
          .filter((i) => {
            if (args?.where?.projectId && i.projectId !== args.where.projectId) {
              return false;
            }
            const st = args?.where?.status;
            if (typeof st === 'string' && i.status !== st) return false;
            if (st && typeof st === 'object' && st.in && !st.in.includes(i.status)) {
              return false;
            }
            return true;
          })
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .map(hydrateInvoice),

      create: async (args: {
        data: {
          invoiceNumber: string;
          projectId: string;
          amount: Prisma.Decimal;
          dueDate: Date;
          status: InvoiceStatus;
        };
      }) => {
        const now = nextDate();
        const created: StoredInvoice = {
          id: nextUuid(),
          ...args.data,
          createdAt: now,
          updatedAt: now,
        };
        invoices.push(created);
        return hydrateInvoice(created);
      },

      update: async (args: {
        where: { id: string };
        data: Partial<StoredInvoice>;
      }) => {
        const found = invoices.find((i) => i.id === args.where.id);
        if (!found) throw new Error('Invoice not found');
        Object.assign(found, args.data, { updatedAt: nextDate() });
        return hydrateInvoice(found);
      },
    },

    payment: {
      create: async (args: {
        data: {
          invoiceId: string;
          amountPaid: Prisma.Decimal;
          paymentDate: Date;
          method: string;
          proofUrl: string | null;
          verifiedById: string;
        };
      }) => {
        const created: StoredPayment = {
          id: nextUuid(),
          ...args.data,
          createdAt: nextDate(),
        };
        payments.push(created);
        return hydratePayment(created);
      },
    },

    auditLog: {
      create: async (args: {
        data: Omit<StoredAuditLog, 'id' | 'createdAt'>;
      }) => {
        const created: StoredAuditLog = {
          id: nextUuid(),
          ...args.data,
          createdAt: nextDate(),
        };
        auditLogs.push(created);
        return {
          ...created,
          user: getUser(created.userId)!,
        };
      },

      findMany: async (args?: {
        where?: {
          entityName?: string;
          action?: string;
          entityId?: string | { in?: string[] };
        };
        take?: number;
      }) => {
        const matched = auditLogs
          .filter((log) => {
            if (
              args?.where?.entityName &&
              log.entityName !== args.where.entityName
            ) {
              return false;
            }
            if (args?.where?.action && log.action !== args.where.action) {
              return false;
            }
            const eid = args?.where?.entityId;
            if (typeof eid === 'string' && log.entityId !== eid) return false;
            if (eid && typeof eid === 'object' && eid.in && !eid.in.includes(log.entityId)) {
              return false;
            }
            return true;
          })
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .map((log) => ({
            ...log,
            user: getUser(log.userId)!,
          }));

        return args?.take ? matched.slice(0, args.take) : matched;
      },
    },
  };

  const prisma = {
    ...prismaBase,
    $transaction: async <T>(
      fn: (tx: typeof prismaBase) => Promise<T>,
    ): Promise<T> => fn(prismaBase),
  };

  const prismaService = prisma as unknown as PrismaService;

  return {
    store: {
      clients,
      quotations,
      contracts,
      projects,
      projectLogs,
      expenses,
      invoices,
      payments,
      auditLogs,
    },
    clientsService: new ClientsService(prismaService),
    quotationsService: new QuotationsService(prismaService),
    contractsService: new ContractsService(prismaService),
    projectsService: new ProjectsService(prismaService),
    expensesService: new ExpensesService(prismaService),
    financeService: new FinanceService(prismaService),
    dashboardService: new DashboardService(prismaService),
    auditService: new AuditService(prismaService),
  };
}

type WorkflowHarness = ReturnType<typeof createInMemoryWorkflowHarness>;

function futureIsoDate(daysFromNow: number): string {
  const date = new Date(Date.now() + daysFromNow * 86_400_000);
  return date.toISOString();
}

function pastIsoDate(daysAgo: number): string {
  const date = new Date(Date.now() - daysAgo * 86_400_000);
  return date.toISOString();
}

// ===========================================================================
// END-TO-END WORKFLOW TESTS — PRD 3A, PRD 3B & TRICKY REAL-WORLD EDGE CASES
// ===========================================================================

describe('End-to-End Business Flow (PRD 3A & 3B) + Tricky Edge Cases', () => {
  let h: WorkflowHarness;

  beforeEach(() => {
    h = createInMemoryWorkflowHarness();
  });

  // -------------------------------------------------------------------------
  // SUITE 1: PRD 3A — Standard Flow (10 Steps + Reject/Revise Loops)
  // -------------------------------------------------------------------------
  describe('PRD 3A — Alur Klien Baru (End-to-End 10 Langkah + Siklus Tolak/Revisi)', () => {
    it('menjalankan alur penuh 3A: Quotation → Kontrak (tolak & revisi) → TTD + auto ONE_TIME → SPK (tolak & revisi) → Lapangan (wajib foto 100%) → Biaya → Invoice/Payment → Profit & Map & Audit', async () => {
      // Langkah 1: Sales membuat Klien NEW_LEAD & Quotation (DRAFT → SENT → NEGOTIATION)
      const client = await h.clientsService.create(
        {
          companyName: 'PT Maju Konstruksi Nusantara',
          contactPerson: 'Hendra Wijaya',
          phone: '081234567890',
          email: 'hendra@majukonstruksi.co.id',
          address: 'Jl. Pettarani No. 12, Makassar',
        },
        SALES_A,
      );
      expect(client.type).toBe(ClientType.NEW_LEAD);

      const quotation = await h.quotationsService.create(
        {
          clientId: client.id,
          title: 'Instalasi Panel Listrik & Genset Gedung A',
          scopeOfWork: 'Survey, pemasangan panel utama, uji beban.',
          totalAmount: 100_000_000,
          validUntil: futureIsoDate(14),
        },
        SALES_A,
      );
      expect(quotation.status).toBe(QuotationStatus.DRAFT);

      const sent = await h.quotationsService.updateStatus(
        quotation.id,
        { status: QuotationStatus.SENT },
        SALES_A,
      );
      expect(sent.status).toBe(QuotationStatus.SENT);

      const negotiated = await h.quotationsService.updateStatus(
        quotation.id,
        { status: QuotationStatus.NEGOTIATION },
        SALES_A,
      );
      expect(negotiated.status).toBe(QuotationStatus.NEGOTIATION);

      // Langkah 2: Sales konversi Quotation → Draft Kontrak (Quotation WON, Contract PENDING_APPROVAL)
      const contract = await h.contractsService.createFromQuotation(
        quotation.id,
        { termsAndCond: 'Termin 50% DP, 50% setelah BAST.' },
        SALES_A,
      );
      expect(contract.status).toBe(ContractStatus.PENDING_APPROVAL);
      expect(contract.totalValue).toBe(100_000_000);
      expect(
        (await h.quotationsService.findOne(quotation.id, SALES_A)).status,
      ).toBe(QuotationStatus.WON);

      // Langkah 3: Owner menolak Kontrak → Sales Revisi & Ajukan Ulang → Owner Approve
      const rejectedContract = await h.contractsService.reject(
        contract.id,
        { rejectionReason: 'Nilai belum termasuk garansi pemeliharaan 1 tahun' },
        OWNER,
      );
      expect(rejectedContract.status).toBe(ContractStatus.REJECTED);
      expect(rejectedContract.rejectionReason).toBe(
        'Nilai belum termasuk garansi pemeliharaan 1 tahun',
      );

      const resubmittedContract = await h.contractsService.resubmit(
        contract.id,
        {
          totalValue: 120_000_000,
          termsAndCond: 'Termin 50jt DP, 70jt pelunasan. Termasuk garansi 1 tahun.',
        },
        SALES_A,
      );
      expect(resubmittedContract.status).toBe(ContractStatus.PENDING_APPROVAL);
      expect(resubmittedContract.totalValue).toBe(120_000_000);
      expect(resubmittedContract.rejectionReason).toBeNull();

      const approvedContract = await h.contractsService.approve(
        contract.id,
        OWNER,
      );
      expect(approvedContract.status).toBe(ContractStatus.APPROVED);

      // Langkah 4: Sales unggah kontrak bertanda tangan → SIGNED + auto-upgrade NEW_LEAD → ONE_TIME
      const signedContract = await h.contractsService.uploadSigned(
        contract.id,
        { signedDocUrl: 'contracts/ctr-2026-001-signed.pdf' },
        SALES_A,
      );
      expect(signedContract.status).toBe(ContractStatus.SIGNED);
      expect(signedContract.client.type).toBe(ClientType.ONE_TIME);

      // Langkah 5–6: Sales ajukan SPK → Owner Tolak SPK → Sales Revisi & Ajukan Ulang → Owner Approve SPK
      const spk = await h.projectsService.create(
        {
          contractId: contract.id,
          title: 'SPK Instalasi Panel Gedung A',
          estimatedCost: 40_000_000,
          locationAddress: 'Jl. Pettarani No. 12',
          province: 'Sulawesi Selatan',
          city: 'Kota Makassar',
          latitude: -5.1477,
          longitude: 119.4327,
          startDate: futureIsoDate(1),
          deadline: futureIsoDate(30),
        },
        SALES_A,
      );
      expect(spk.status).toBe(ProjectStatus.PENDING_APPROVAL);
      expect(spk.contractValue).toBe(120_000_000);

      const rejectedSpk = await h.projectsService.rejectSpk(
        spk.id,
        { rejectionReason: 'Estimasi biaya material terlalu rendah, cek ulang' },
        OWNER,
      );
      expect(rejectedSpk.status).toBe(ProjectStatus.CANCELLED);
      expect(rejectedSpk.rejectionReason).toBe(
        'Estimasi biaya material terlalu rendah, cek ulang',
      );

      // Pastikan GET /projects & GET /projects/:id menghidrasi rejectionReason & Sales bisa melihat estimatedCost saat CANCELLED
      const salesProjectList = await h.projectsService.findAll({}, SALES_A);
      expect(salesProjectList[0].rejectionReason).toBe(
        'Estimasi biaya material terlalu rendah, cek ulang',
      );
      const salesProjectDetail = await h.projectsService.findOne(spk.id, SALES_A);
      expect(salesProjectDetail).toMatchObject({
        estimatedCost: 40_000_000,
      });
      expect(
        'expenses' in salesProjectDetail ? salesProjectDetail.expenses : undefined,
      ).toBeUndefined();
      expect(
        'invoices' in salesProjectDetail ? salesProjectDetail.invoices : undefined,
      ).toBeUndefined();

      // Sales revisi SPK — bahkan jika mencoba mengubah contractValue pada SPK berbasis kontrak, nilai kontrak asli tetap dijaga!
      const resubmittedSpk = await h.projectsService.resubmitSpk(
        spk.id,
        {
          estimatedCost: 45_000_000,
          contractValue: 999_999_999,
          locationAddress: 'Jl. Pettarani No. 12, Gedung Utama',
        },
        SALES_A,
      );
      expect(resubmittedSpk.status).toBe(ProjectStatus.PENDING_APPROVAL);
      expect(resubmittedSpk.estimatedCost).toBe(45_000_000);
      expect(resubmittedSpk.contractValue).toBe(120_000_000);
      expect(resubmittedSpk.rejectionReason).toBeNull();

      const approvedSpk = await h.projectsService.approveSpk(
        spk.id,
        { fieldLeadId: FIELD_A.id },
        OWNER,
      );
      expect(approvedSpk.status).toBe(ProjectStatus.APPROVED);
      expect(approvedSpk.fieldLeadId).toBe(FIELD_A.id);

      // Langkah 7: Staf Lapangan update progres (SURVEY → IN_PROGRESS) & ajukan 2 klaim biaya
      await h.projectsService.createLog(
        spk.id,
        { progressPercent: 0, notes: 'Survey lokasi awal selesai' },
        FIELD_A,
      );
      expect((await h.projectsService.findOne(spk.id, OWNER)).status).toBe(
        ProjectStatus.SURVEY,
      );

      await h.projectsService.createLog(
        spk.id,
        {
          progressPercent: 60,
          notes: 'Pemasangan panel utama berjalan lancar',
          photoUrl: 'progress/panel-60.jpg',
        },
        FIELD_A,
      );
      expect((await h.projectsService.findOne(spk.id, OWNER)).status).toBe(
        ProjectStatus.IN_PROGRESS,
      );

      const expenseApproved = await h.expensesService.create(
        {
          projectId: spk.id,
          category: 'Material',
          description: 'Kabel NYY & MCB utama',
          amount: 15_000_000,
          receiptUrl: 'receipts/nota-kabel.jpg',
        },
        FIELD_A,
      );
      const expenseRejected = await h.expensesService.create(
        {
          projectId: spk.id,
          category: 'Lainnya',
          description: 'Pembelian tanpa nota resmi',
          amount: 5_000_000,
        },
        FIELD_A,
      );

      // Peta Owner menampilkan pin AMBER saat ada klaim biaya PENDING
      let mapPoints = await h.dashboardService.getMap({});
      expect(mapPoints[0].pinColor).toBe('AMBER');

      // Langkah 8: Finance tolak klaim tanpa nota & setujui klaim material → hanya biaya APPROVED yang memotong Profit Riil
      await h.expensesService.reject(
        expenseRejected.id,
        { rejectionReason: 'Tidak melampirkan foto struk pembelian' },
        FINANCE,
      );
      await h.expensesService.approve(expenseApproved.id, FINANCE);

      const midDetail = await h.projectsService.findOne(spk.id, OWNER);
      expect(midDetail).toMatchObject({
        totalApprovedExpenses: 15_000_000,
        realProfit: 105_000_000,
      });

      // Pin peta kembali GREEN setelah biaya PENDING selesai & belum ada invoice menunggak
      mapPoints = await h.dashboardService.getMap({});
      expect(mapPoints[0].pinColor).toBe('GREEN');

      // Progres 100% wajib unggah foto bukti penyelesaian
      await expect(
        h.projectsService.createLog(
          spk.id,
          { progressPercent: 100, notes: 'Selesai tanpa foto' },
          FIELD_A,
        ),
      ).rejects.toThrow(BadRequestException);

      await h.projectsService.createLog(
        spk.id,
        {
          progressPercent: 100,
          notes: 'Uji beban lolos dan serah terima BAST selesai',
          photoUrl: 'progress/bast-100.jpg',
        },
        FIELD_A,
      );
      expect((await h.projectsService.findOne(spk.id, OWNER)).status).toBe(
        ProjectStatus.COMPLETED,
      );

      // Langkah 9: Finance buat Invoice termin (DP + Pelunasan), cek guard over-invoicing, catat pembayaran PARTIAL → PAID
      const inv1 = await h.financeService.createInvoice(
        {
          projectId: spk.id,
          amount: 50_000_000,
          dueDate: futureIsoDate(7),
        },
        FINANCE,
      );
      expect(inv1.status).toBe(InvoiceStatus.UNPAID);
      expect(inv1.project.client.phone).toBe('081234567890');
      expect(inv1.project.client.email).toBe('hendra@majukonstruksi.co.id');

      // Pin peta berubah AMBER karena ada invoice UNPAID
      mapPoints = await h.dashboardService.getMap({});
      expect(mapPoints[0].pinColor).toBe('AMBER');

      const partialPay = await h.financeService.createPayment(
        {
          invoiceId: inv1.id,
          amountPaid: 20_000_000,
          method: 'Transfer Bank Mandiri',
          proofUrl: 'receipts/trf-dp-1.jpg',
        },
        FINANCE,
      );
      expect(partialPay.invoice.status).toBe(InvoiceStatus.PARTIAL);
      expect(partialPay.invoice.remaining).toBe(30_000_000);

      const inv2 = await h.financeService.createInvoice(
        {
          projectId: spk.id,
          amount: 70_000_000,
          dueDate: futureIsoDate(14),
        },
        FINANCE,
      );
      expect(inv2.amount).toBe(70_000_000);

      // Over-invoicing (total 120jt + 1jt > contractValue 120jt) harus diblokir
      await expect(
        h.financeService.createInvoice(
          {
            projectId: spk.id,
            amount: 1_000_000,
            dueDate: futureIsoDate(21),
          },
          FINANCE,
        ),
      ).rejects.toThrow(BadRequestException);

      // Lunasi kedua invoice
      const fullPay1 = await h.financeService.createPayment(
        {
          invoiceId: inv1.id,
          amountPaid: 30_000_000,
          method: 'Transfer Bank Mandiri',
        },
        FINANCE,
      );
      expect(fullPay1.invoice.status).toBe(InvoiceStatus.PAID);
      expect(fullPay1.invoice.remaining).toBe(0);

      const fullPay2 = await h.financeService.createPayment(
        {
          invoiceId: inv2.id,
          amountPaid: 70_000_000,
          method: 'Transfer Bank Mandiri',
        },
        FINANCE,
      );
      expect(fullPay2.invoice.status).toBe(InvoiceStatus.PAID);

      // Langkah 10: Executive Dashboard, Command Center Map, dan Audit Trail sinkron real-time
      const summary = await h.dashboardService.getSummary();
      expect(summary.totalRevenue).toBe(120_000_000);
      expect(summary.realNetProfit).toBe(105_000_000);
      expect(summary.pendingReceivables).toBe(0);
      expect(summary.activeProjectsCount).toBe(0);

      const finalMap = await h.dashboardService.getMap({
        province: 'Sulawesi Selatan',
        city: 'Kota Makassar',
      });
      expect(finalMap).toHaveLength(1);
      expect(finalMap[0].pinColor).toBe('GREEN');
      expect(finalMap[0].paymentStatus).toBe(InvoiceStatus.PAID);
      expect(finalMap[0].latestPhotoUrl).toBe('progress/bast-100.jpg');
      expect(finalMap[0].realNetProfit).toBe(105_000_000);

      const logs = await h.auditService.findAll();
      const recordedActions = new Set(logs.map((l) => l.action));
      expect(recordedActions).toEqual(
        new Set([
          'UPDATE_QUOTATION_STATUS',
          'REJECT_CONTRACT',
          'RESUBMIT_CONTRACT',
          'APPROVE_CONTRACT',
          'UPLOAD_SIGNED_CONTRACT',
          'REJECT_SPK',
          'RESUBMIT_SPK',
          'APPROVE_SPK',
          'REJECT_EXPENSE',
          'APPROVE_EXPENSE',
          'CREATE_INVOICE',
          'RECORD_PAYMENT',
        ]),
      );
    });
  });

  // -------------------------------------------------------------------------
  // SUITE 2: PRD 3B — Retainer / Repeat Order (Sales & Owner Direct Flow)
  // -------------------------------------------------------------------------
  describe('PRD 3B — Alur Klien Tetap (Retainer / Repeat Order)', () => {
    it('membedakan alur Sales (tetap butuh approval Owner) vs Owner (langsung APPROVED dengan PIC) dan mengizinkan revisi nilai kontrak saat Repeat Order ditolak', async () => {
      // Hanya Owner yang boleh membuat klien RETAINER
      await expect(
        h.clientsService.create(
          {
            companyName: 'PT Pelabuhan Timur Tbk',
            contactPerson: 'Pak Aris',
            phone: '081111222333',
            type: ClientType.RETAINER,
          },
          SALES_A,
        ),
      ).rejects.toThrow(ForbiddenException);

      const retainerClient = await h.clientsService.create(
        {
          companyName: 'PT Pelabuhan Timur Tbk',
          contactPerson: 'Pak Aris',
          phone: '081111222333',
          type: ClientType.RETAINER,
          assignedSalesId: SALES_A.id,
        },
        OWNER,
      );

      // 3B Jalur Sales: Sales mencoba menyelipkan fieldLeadId agar auto-approve → tetap dipaksa PENDING_APPROVAL & fieldLeadId = null
      const salesRepeatOrder = await h.projectsService.create(
        {
          clientId: retainerClient.id,
          title: 'Maintenance Berkala Crane Q1',
          contractValue: 200_000_000,
          estimatedCost: 80_000_000,
          fieldLeadId: FIELD_A.id,
          deadline: futureIsoDate(20),
        },
        SALES_A,
      );
      expect(salesRepeatOrder.contractId).toBeNull();
      expect(salesRepeatOrder.status).toBe(ProjectStatus.PENDING_APPROVAL);
      expect(salesRepeatOrder.fieldLeadId).toBeNull();

      // Owner menolak karena nilai terlalu tinggi → Sales revisi contractValue (diizinkan karena Retainer non-kontrak)
      await h.projectsService.rejectSpk(
        salesRepeatOrder.id,
        { rejectionReason: 'Sesuaikan tarif dengan rate card 160jt' },
        OWNER,
      );
      const revisedRetainerSpk = await h.projectsService.resubmitSpk(
        salesRepeatOrder.id,
        { contractValue: 160_000_000, estimatedCost: 65_000_000 },
        SALES_A,
      );
      expect(revisedRetainerSpk.status).toBe(ProjectStatus.PENDING_APPROVAL);
      expect(revisedRetainerSpk.contractValue).toBe(160_000_000);
      expect(revisedRetainerSpk.estimatedCost).toBe(65_000_000);

      // 3B Jalur Owner Direct: Owner membuat Repeat Order + pilih PIC Lapangan → langsung APPROVED + tercatat di AuditLog
      const ownerDirectSpk = await h.projectsService.create(
        {
          clientId: retainerClient.id,
          title: 'Inspeksi Darurat Dermaga 3',
          contractValue: 75_000_000,
          estimatedCost: 25_000_000,
          fieldLeadId: FIELD_A.id,
          deadline: futureIsoDate(10),
        },
        OWNER,
      );
      expect(ownerDirectSpk.status).toBe(ProjectStatus.APPROVED);
      expect(ownerDirectSpk.fieldLeadId).toBe(FIELD_A.id);

      const auditEntry = h.store.auditLogs.find(
        (log) =>
          log.entityId === ownerDirectSpk.id && log.action === 'APPROVE_SPK',
      );
      expect(auditEntry).toBeDefined();
      expect(auditEntry?.newValue).toMatchObject({
        status: ProjectStatus.APPROVED,
        fieldLeadId: FIELD_A.id,
        source: 'OWNER_RETAINER_DIRECT',
      });

      // Jika Owner membuat Repeat Order TANPA fieldLeadId, tidak auto-approve (tetap PENDING_APPROVAL)
      const ownerNoPicSpk = await h.projectsService.create(
        {
          clientId: retainerClient.id,
          title: 'Jadwal Pemeliharaan Q2 (PIC menyusul)',
          contractValue: 90_000_000,
        },
        OWNER,
      );
      expect(ownerNoPicSpk.status).toBe(ProjectStatus.PENDING_APPROVAL);
      expect(ownerNoPicSpk.fieldLeadId).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // SUITE 3: Tricky Real-World Edge Cases, IDOR, State Locks & Decimal Math
  // -------------------------------------------------------------------------
  describe('Edge Cases Rumit & Batas Keamanan Lintas Role', () => {
    it('Edge Case 1 — IDOR lintas Sales: Sales B tidak dapat mengakses, merevisi, atau memanipulasi klien, quotation, kontrak, maupun SPK milik Sales A', async () => {
      const clientA = await h.clientsService.create(
        {
          companyName: 'PT Rahasia Klien A',
          contactPerson: 'Bu Dewi',
          phone: '081999888777',
        },
        SALES_A,
      );

      // Sales B tidak bisa membuat quotation untuk klien Sales A
      await expect(
        h.quotationsService.create(
          {
            clientId: clientA.id,
            title: 'Quotation Ilegal',
            scopeOfWork: 'Test IDOR',
            totalAmount: 10_000_000,
          },
          SALES_B,
        ),
      ).rejects.toThrow(NotFoundException);

      const qtA = await h.quotationsService.create(
        {
          clientId: clientA.id,
          title: 'Proyek Eksklusif A',
          scopeOfWork: 'Scope A',
          totalAmount: 50_000_000,
        },
        SALES_A,
      );

      // Sales B tidak bisa membaca, mengubah status, atau konversi quotation Sales A
      await expect(
        h.quotationsService.findOne(qtA.id, SALES_B),
      ).rejects.toThrow(NotFoundException);
      await expect(
        h.quotationsService.updateStatus(
          qtA.id,
          { status: QuotationStatus.SENT },
          SALES_B,
        ),
      ).rejects.toThrow(NotFoundException);
      await expect(
        h.contractsService.createFromQuotation(qtA.id, {}, SALES_B),
      ).rejects.toThrow(NotFoundException);

      const ctrA = await h.contractsService.createFromQuotation(
        qtA.id,
        {},
        SALES_A,
      );
      await h.contractsService.reject(
        ctrA.id,
        { rejectionReason: 'Perlu revisi termin' },
        OWNER,
      );

      // Sales B tidak bisa resubmit kontrak REJECTED milik Sales A
      await expect(
        h.contractsService.resubmit(ctrA.id, { totalValue: 55_000_000 }, SALES_B),
      ).rejects.toThrow(NotFoundException);

      await h.contractsService.resubmit(ctrA.id, {}, SALES_A);
      await h.contractsService.approve(ctrA.id, OWNER);

      // Sales B tidak bisa upload-signed kontrak milik Sales A
      await expect(
        h.contractsService.uploadSigned(
          ctrA.id,
          { signedDocUrl: 'contracts/hijack.pdf' },
          SALES_B,
        ),
      ).rejects.toThrow(NotFoundException);

      await h.contractsService.uploadSigned(
        ctrA.id,
        { signedDocUrl: 'contracts/valid.pdf' },
        SALES_A,
      );

      // Sales B tidak bisa membuat SPK dari kontrak SIGNED milik Sales A
      await expect(
        h.projectsService.create(
          { contractId: ctrA.id, title: 'SPK Hijack' },
          SALES_B,
        ),
      ).rejects.toThrow(NotFoundException);

      const spkA = await h.projectsService.create(
        { contractId: ctrA.id, title: 'SPK Sah A' },
        SALES_A,
      );
      await h.projectsService.rejectSpk(
        spkA.id,
        { rejectionReason: 'Revisi jadwal' },
        OWNER,
      );

      // Sales B tidak bisa melihat atau resubmit SPK milik Sales A
      expect(await h.projectsService.findAll({}, SALES_B)).toHaveLength(0);
      await expect(
        h.projectsService.resubmitSpk(spkA.id, { title: 'Bajakan' }, SALES_B),
      ).rejects.toThrow(NotFoundException);
    });

    it('Edge Case 2 — Mencegah konversi ganda, replay status terminal, SPK ganda per kontrak, dan SPK tanpa kontrak untuk klien non-RETAINER', async () => {
      const client = await h.clientsService.create(
        {
          companyName: 'PT Satu Kali Order',
          contactPerson: 'Pak Joko',
          phone: '081200001111',
        },
        SALES_A,
      );

      // Klien NEW_LEAD tidak boleh langsung dibuatkan SPK tanpa kontrak
      await expect(
        h.projectsService.create(
          {
            clientId: client.id,
            title: 'Bypass Kontrak',
            contractValue: 20_000_000,
          },
          SALES_A,
        ),
      ).rejects.toThrow(BadRequestException);

      // Quotation LOST tidak boleh dibuka kembali atau dikonversi ke kontrak
      const lostQt = await h.quotationsService.create(
        {
          clientId: client.id,
          title: 'Penawaran Kalah',
          scopeOfWork: 'Scope',
          totalAmount: 30_000_000,
        },
        SALES_A,
      );
      await h.quotationsService.updateStatus(
        lostQt.id,
        { status: QuotationStatus.SENT },
        SALES_A,
      );
      await h.quotationsService.updateStatus(
        lostQt.id,
        { status: QuotationStatus.LOST },
        SALES_A,
      );
      await expect(
        h.quotationsService.updateStatus(
          lostQt.id,
          { status: QuotationStatus.NEGOTIATION },
          SALES_A,
        ),
      ).rejects.toThrow(BadRequestException);
      await expect(
        h.contractsService.createFromQuotation(lostQt.id, {}, SALES_A),
      ).rejects.toThrow(BadRequestException);

      // Quotation yang sudah WON tidak boleh dikonversi ulang (409 Conflict)
      const wonQt = await h.quotationsService.create(
        {
          clientId: client.id,
          title: 'Penawaran Menang',
          scopeOfWork: 'Scope',
          totalAmount: 60_000_000,
        },
        SALES_A,
      );
      const ctr = await h.contractsService.createFromQuotation(
        wonQt.id,
        {},
        SALES_A,
      );
      await expect(
        h.contractsService.createFromQuotation(wonQt.id, {}, SALES_A),
      ).rejects.toThrow(ConflictException);

      // Kontrak APPROVED (belum SIGNED) belum boleh diajukan SPK
      await h.contractsService.approve(ctr.id, OWNER);
      await expect(
        h.projectsService.create(
          { contractId: ctr.id, title: 'SPK Prematur' },
          SALES_A,
        ),
      ).rejects.toThrow(BadRequestException);

      // Setelah SIGNED, SPK hanya boleh dibuat 1 kali per kontrak (relasi 1-to-1)
      await h.contractsService.uploadSigned(
        ctr.id,
        { signedDocUrl: 'contracts/signed.pdf' },
        SALES_A,
      );
      await h.projectsService.create(
        { contractId: ctr.id, title: 'SPK Pertama' },
        SALES_A,
      );
      await expect(
        h.projectsService.create(
          { contractId: ctr.id, title: 'SPK Duplikat' },
          SALES_A,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('Edge Case 3 — SPK CANCELLED yang sudah terlanjur memiliki PIC atau jejak eksekusi (log/biaya/invoice) TIDAK boleh di-resubmit', async () => {
      const retainer = await h.clientsService.create(
        {
          companyName: 'PT Operasional Berjalan',
          contactPerson: 'Bu Sari',
          phone: '081355556666',
          type: ClientType.RETAINER,
          assignedSalesId: SALES_A.id,
        },
        OWNER,
      );

      const proj = await h.projectsService.create(
        {
          clientId: retainer.id,
          title: 'Proyek Dibatalkan Tengah Jalan',
          contractValue: 50_000_000,
          fieldLeadId: FIELD_A.id,
        },
        OWNER,
      );

      // Teknisi sudah mencatat log progres
      await h.projectsService.createLog(
        proj.id,
        { progressPercent: 25, notes: 'Sudah mulai kerja' },
        FIELD_A,
      );

      // Simulasikan pembatalan proyek di tengah jalan (CANCELLED tetapi sudah ada fieldLeadId & log)
      const storedProj = h.store.projects.find((p) => p.id === proj.id)!;
      storedProj.status = ProjectStatus.CANCELLED;

      await expect(
        h.projectsService.resubmitSpk(
          proj.id,
          { title: 'Coba hidupkan proyek batal' },
          SALES_A,
        ),
      ).rejects.toThrow(BadRequestException);

      // Bahkan jika fieldLeadId dikosongkan, keberadaan log tetap memblokir resubmitSpk
      storedProj.fieldLeadId = null;
      await expect(
        h.projectsService.resubmitSpk(
          proj.id,
          { title: 'Tetap harus ditolak karena ada log' },
          SALES_A,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('Edge Case 4 — Batas Staf Lapangan: isolasi PIC, dilarang progres mundur, terkunci setelah COMPLETED, dan data finansial disembunyikan', async () => {
      const retainer = await h.clientsService.create(
        {
          companyName: 'PT Lapangan Aman',
          contactPerson: 'Pak Dedi',
          phone: '081377778888',
          type: ClientType.RETAINER,
          assignedSalesId: SALES_A.id,
        },
        OWNER,
      );

      const proj = await h.projectsService.create(
        {
          clientId: retainer.id,
          title: 'Pemasangan CCTV Gudang',
          contractValue: 80_000_000,
          estimatedCost: 30_000_000,
          fieldLeadId: FIELD_A.id,
        },
        OWNER,
      );

      // FIELD_B bukan PIC proyek ini → tidak boleh baca detail, log progres, atau klaim biaya
      expect(await h.projectsService.findAll({}, FIELD_B)).toHaveLength(0);
      await expect(
        h.projectsService.findOne(proj.id, FIELD_B),
      ).rejects.toThrow(NotFoundException);
      await expect(
        h.projectsService.createLog(
          proj.id,
          { progressPercent: 10, notes: 'Teknisi salah' },
          FIELD_B,
        ),
      ).rejects.toThrow(ForbiddenException);
      await expect(
        h.expensesService.create(
          {
            projectId: proj.id,
            category: 'Transport',
            description: 'Bensin',
            amount: 100_000,
          },
          FIELD_B,
        ),
      ).rejects.toThrow(ForbiddenException);

      // FIELD_A tidak melihat data finansial proyek
      const fieldView = await h.projectsService.findOne(proj.id, FIELD_A);
      expect('contractValue' in fieldView).toBe(false);
      expect('estimatedCost' in fieldView).toBe(false);
      expect('realProfit' in fieldView).toBe(false);

      // Progres mundur (50% → 30%) ditolak
      await h.projectsService.createLog(
        proj.id,
        { progressPercent: 50, notes: 'Setengah jalan' },
        FIELD_A,
      );
      await expect(
        h.projectsService.createLog(
          proj.id,
          { progressPercent: 30, notes: 'Mundur' },
          FIELD_A,
        ),
      ).rejects.toThrow(BadRequestException);

      // Selesaikan proyek dengan foto 100%
      await h.projectsService.createLog(
        proj.id,
        {
          progressPercent: 100,
          notes: 'Rampung',
          photoUrl: 'progress/cctv-done.jpg',
        },
        FIELD_A,
      );

      // Setelah COMPLETED, tidak boleh tambah log progres maupun klaim biaya baru
      await expect(
        h.projectsService.createLog(
          proj.id,
          {
            progressPercent: 100,
            notes: 'Log tambahan setelah selesai',
            photoUrl: 'progress/extra.jpg',
          },
          FIELD_A,
        ),
      ).rejects.toThrow(BadRequestException);
      await expect(
        h.expensesService.create(
          {
            projectId: proj.id,
            category: 'Material',
            description: 'Klaim susulan setelah selesai',
            amount: 500_000,
          },
          FIELD_A,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('Edge Case 5 — Presisi Decimal (tanpa float drift), blokir overpayment Rp 0,01, dan logika pin RED (Overdue & Over Budget)', async () => {
      const retainer = await h.clientsService.create(
        {
          companyName: 'PT Presisi Finansial',
          contactPerson: 'Ibu Maya',
          phone: '081300009999',
          type: ClientType.RETAINER,
          assignedSalesId: SALES_A.id,
        },
        OWNER,
      );

      // Proyek sudah lewat deadline (overdue) dengan nilai kontrak mengandung sen
      const proj = await h.projectsService.create(
        {
          clientId: retainer.id,
          title: 'Kalibrasi Sensor Presisi',
          contractValue: 1_000_000.3,
          estimatedCost: 300_000,
          fieldLeadId: FIELD_A.id,
          deadline: pastIsoDate(3),
        },
        OWNER,
      );

      // Overdue & belum COMPLETED → pin RED
      let map = await h.dashboardService.getMap({});
      expect(map[0].pinColor).toBe('RED');

      // 3 invoice dengan pecahan desimal yang totalnya tepat 1_000_000.30 (rawan float drift jika pakai JS number biasa)
      const i1 = await h.financeService.createInvoice(
        { projectId: proj.id, amount: 333_333.1, dueDate: futureIsoDate(5) },
        FINANCE,
      );
      await h.financeService.createInvoice(
        { projectId: proj.id, amount: 333_333.1, dueDate: futureIsoDate(10) },
        FINANCE,
      );
      await h.financeService.createInvoice(
        { projectId: proj.id, amount: 333_334.1, dueDate: futureIsoDate(15) },
        FINANCE,
      );

      // Tambah Rp 0,01 saja harus gagal karena melebihi contractValue
      await expect(
        h.financeService.createInvoice(
          { projectId: proj.id, amount: 0.01, dueDate: futureIsoDate(20) },
          FINANCE,
        ),
      ).rejects.toThrow(BadRequestException);

      // Bayar lebih Rp 0,01 dari nominal invoice harus gagal
      await expect(
        h.financeService.createPayment(
          { invoiceId: i1.id, amountPaid: 333_333.11, method: 'Transfer' },
          FINANCE,
        ),
      ).rejects.toThrow(BadRequestException);

      // Bayar tepat ke sen → PAID dengan remaining = 0
      const exactPay = await h.financeService.createPayment(
        { invoiceId: i1.id, amountPaid: 333_333.1, method: 'Transfer' },
        FINANCE,
      );
      expect(exactPay.invoice.status).toBe(InvoiceStatus.PAID);
      expect(exactPay.invoice.remaining).toBe(0);

      // Klaim biaya yang melampaui estimatedCost (350rb > 300rb) → Over Budget!
      const overBudgetExp = await h.expensesService.create(
        {
          projectId: proj.id,
          category: 'Sparepart',
          description: 'Penggantian modul sensor darurat',
          amount: 350_000,
          receiptUrl: 'receipts/sensor.jpg',
        },
        FIELD_A,
      );
      await h.expensesService.approve(overBudgetExp.id, FINANCE);

      // Selesaikan proyek (overdue status selesai), tetapi karena Over Budget, pin TETAP RED!
      await h.projectsService.createLog(
        proj.id,
        {
          progressPercent: 100,
          notes: 'Selesai meski over budget',
          photoUrl: 'progress/sensor-done.jpg',
        },
        FIELD_A,
      );
      map = await h.dashboardService.getMap({});
      expect(map[0].pinColor).toBe('RED');
      expect(map[0].approvedExpenses).toBe(350_000);
    });

    it('Edge Case 6 — Validasi ketat PIC Lapangan: menolak user non-FIELD_STAFF atau FIELD_STAFF non-aktif pada approval maupun Owner Repeat Order', async () => {
      const retainer = await h.clientsService.create(
        {
          companyName: 'PT Validasi PIC',
          contactPerson: 'Pak Agus',
          phone: '081344445555',
          type: ClientType.RETAINER,
          assignedSalesId: SALES_A.id,
        },
        OWNER,
      );

      // Owner Repeat Order dengan FIELD_STAFF non-aktif ditolak
      await expect(
        h.projectsService.create(
          {
            clientId: retainer.id,
            title: 'PIC Resign',
            contractValue: 40_000_000,
            fieldLeadId: FIELD_INACTIVE.id,
          },
          OWNER,
        ),
      ).rejects.toThrow(BadRequestException);

      // Owner Repeat Order dengan user ber-role SALES sebagai PIC ditolak
      await expect(
        h.projectsService.create(
          {
            clientId: retainer.id,
            title: 'PIC Salah Role',
            contractValue: 40_000_000,
            fieldLeadId: SALES_A.id,
          },
          OWNER,
        ),
      ).rejects.toThrow(BadRequestException);

      // Approval SPK dengan PIC non-aktif juga ditolak
      const pendingSpk = await h.projectsService.create(
        {
          clientId: retainer.id,
          title: 'SPK Menunggu PIC Sah',
          contractValue: 40_000_000,
        },
        SALES_A,
      );
      await expect(
        h.projectsService.approveSpk(
          pendingSpk.id,
          { fieldLeadId: FIELD_INACTIVE.id },
          OWNER,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
