import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { InvoiceStatus } from '../../../generated/prisma/enums.js';

export class GetInvoicesQueryDto {
  @IsOptional()
  @IsEnum(InvoiceStatus, { message: 'Status tagihan tidak valid' })
  status?: InvoiceStatus;

  @IsOptional()
  @IsUUID('all', { message: 'ID proyek tidak valid' })
  projectId?: string;
}
