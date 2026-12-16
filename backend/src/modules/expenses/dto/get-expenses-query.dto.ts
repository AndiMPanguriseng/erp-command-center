import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { ExpenseStatus } from '../../../generated/prisma/enums.js';

export class GetExpensesQueryDto {
  @IsOptional()
  @IsEnum(ExpenseStatus, { message: 'Status biaya tidak valid' })
  status?: ExpenseStatus;

  @IsOptional()
  @IsUUID('all', { message: 'ID proyek tidak valid' })
  projectId?: string;
}
