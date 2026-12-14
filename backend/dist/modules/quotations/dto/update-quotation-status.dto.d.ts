export declare const UPDATABLE_QUOTATION_STATUSES: readonly ["DRAFT", "SENT", "NEGOTIATION", "LOST"];
export type UpdatableQuotationStatus = (typeof UPDATABLE_QUOTATION_STATUSES)[number];
export declare class UpdateQuotationStatusDto {
    status: UpdatableQuotationStatus;
}
