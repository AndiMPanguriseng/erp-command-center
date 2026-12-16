import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { ProjectStatus } from '../../../generated/prisma/enums.js';

export class GetMapQueryDto {
  @IsOptional()
  @IsString()
  province?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsEnum(ProjectStatus, { message: 'Status proyek tidak valid' })
  status?: ProjectStatus;

  @IsOptional()
  @IsUUID('all', { message: 'ID sales tidak valid' })
  salesId?: string;
}
