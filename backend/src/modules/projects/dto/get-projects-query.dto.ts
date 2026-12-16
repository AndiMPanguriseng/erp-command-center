import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { ProjectStatus } from '../../../generated/prisma/enums.js';

export class GetProjectsQueryDto {
  @IsOptional()
  @IsEnum(ProjectStatus, { message: 'Status proyek tidak valid' })
  status?: ProjectStatus;

  @IsOptional()
  @IsUUID('all', { message: 'ID klien tidak valid' })
  clientId?: string;
}
