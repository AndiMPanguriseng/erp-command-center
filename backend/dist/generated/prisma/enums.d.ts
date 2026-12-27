export declare const Role: {
    readonly OWNER: "OWNER";
    readonly SALES: "SALES";
    readonly FIELD_STAFF: "FIELD_STAFF";
    readonly FINANCE: "FINANCE";
};
export type Role = (typeof Role)[keyof typeof Role];
export declare const ClientType: {
    readonly NEW_LEAD: "NEW_LEAD";
    readonly ONE_TIME: "ONE_TIME";
    readonly RETAINER: "RETAINER";
};
export type ClientType = (typeof ClientType)[keyof typeof ClientType];
export declare const ServiceType: {
    readonly INSTALLATION: "INSTALLATION";
    readonly PREVENTIVE_MAINTENANCE: "PREVENTIVE_MAINTENANCE";
};
export type ServiceType = (typeof ServiceType)[keyof typeof ServiceType];
export declare const RabItemCategory: {
    readonly JASA: "JASA";
    readonly MATERIAL: "MATERIAL";
};
export type RabItemCategory = (typeof RabItemCategory)[keyof typeof RabItemCategory];
export declare const QuotationStatus: {
    readonly DRAFT: "DRAFT";
    readonly SENT: "SENT";
    readonly NEGOTIATION: "NEGOTIATION";
    readonly WON: "WON";
    readonly LOST: "LOST";
};
export type QuotationStatus = (typeof QuotationStatus)[keyof typeof QuotationStatus];
export declare const ContractStatus: {
    readonly DRAFT: "DRAFT";
    readonly PENDING_APPROVAL: "PENDING_APPROVAL";
    readonly APPROVED: "APPROVED";
    readonly SIGNED: "SIGNED";
    readonly REJECTED: "REJECTED";
};
export type ContractStatus = (typeof ContractStatus)[keyof typeof ContractStatus];
export declare const ProjectStatus: {
    readonly PENDING_APPROVAL: "PENDING_APPROVAL";
    readonly APPROVED: "APPROVED";
    readonly SURVEY: "SURVEY";
    readonly IN_PROGRESS: "IN_PROGRESS";
    readonly COMPLETED: "COMPLETED";
    readonly CANCELLED: "CANCELLED";
};
export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus];
export declare const ExpenseStatus: {
    readonly PENDING: "PENDING";
    readonly APPROVED: "APPROVED";
    readonly REJECTED: "REJECTED";
};
export type ExpenseStatus = (typeof ExpenseStatus)[keyof typeof ExpenseStatus];
export declare const InvoiceStatus: {
    readonly UNPAID: "UNPAID";
    readonly PARTIAL: "PARTIAL";
    readonly PAID: "PAID";
    readonly OVERDUE: "OVERDUE";
};
export type InvoiceStatus = (typeof InvoiceStatus)[keyof typeof InvoiceStatus];
