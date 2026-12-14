import { IsEnum, IsOptional } from 'class-validator';
import { Role } from '../../../generated/prisma/enums.js';

export class GetUsersQueryDto {
  @IsOptional()
  @IsEnum(Role, { message: 'Role tidak valid' })
  role?: Role;
}
