import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { QuotationStatus } from '../../../generated/prisma/enums.js';

export class GetQuotationsQueryDto {
  @IsOptional()
  @IsEnum(QuotationStatus, { message: 'Status penawaran tidak valid' })
  status?: QuotationStatus;

  @IsOptional()
  @IsUUID('all', { message: 'ID klien tidak valid' })
  clientId?: string;
}
