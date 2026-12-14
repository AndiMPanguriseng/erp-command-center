import { IsIn } from 'class-validator';
import { QuotationStatus } from '../../../generated/prisma/enums.js';

export const UPDATABLE_QUOTATION_STATUSES = [
  QuotationStatus.DRAFT,
  QuotationStatus.SENT,
  QuotationStatus.NEGOTIATION,
  QuotationStatus.LOST,
] as const;

export type UpdatableQuotationStatus =
  (typeof UPDATABLE_QUOTATION_STATUSES)[number];

export class UpdateQuotationStatusDto {
  @IsIn(UPDATABLE_QUOTATION_STATUSES, {
    message: 'Status hanya dapat diubah ke DRAFT, SENT, NEGOTIATION, atau LOST',
  })
  status: UpdatableQuotationStatus;
}
