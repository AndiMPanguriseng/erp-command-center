import { IsEnum, IsOptional } from 'class-validator';
import { ContractStatus } from '../../../generated/prisma/enums.js';

export class GetContractsQueryDto {
  @IsOptional()
  @IsEnum(ContractStatus, { message: 'Status kontrak tidak valid' })
  status?: ContractStatus;
}
