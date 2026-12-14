import { IsEnum, IsOptional } from 'class-validator';
import { ClientType } from '../../../generated/prisma/enums.js';

export class GetClientsQueryDto {
  @IsOptional()
  @IsEnum(ClientType, { message: 'Tipe klien tidak valid' })
  type?: ClientType;
}
