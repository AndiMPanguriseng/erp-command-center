import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { LIST_PAGE_SIZE_MAX } from '../../../common/index.js';
import { QuotationStatus } from '../../../generated/prisma/enums.js';

export class GetQuotationsQueryDto {
  @IsOptional()
  @IsEnum(QuotationStatus, { message: 'Status penawaran tidak valid' })
  status?: QuotationStatus;

  @IsOptional()
  @IsUUID('all', { message: 'ID klien tidak valid' })
  clientId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Kata kunci pencarian maksimal 100 karakter' })
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Halaman harus berupa bilangan bulat' })
  @Min(1, { message: 'Halaman minimal 1' })
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit harus berupa bilangan bulat' })
  @Min(1, { message: 'Limit minimal 1' })
  @Max(LIST_PAGE_SIZE_MAX, {
    message: `Limit maksimal ${LIST_PAGE_SIZE_MAX}`,
  })
  limit?: number;
}
