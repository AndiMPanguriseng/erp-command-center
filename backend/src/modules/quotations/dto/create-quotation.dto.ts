import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
} from 'class-validator';
import { MONEY_MAX } from '../../../common/index.js';

export class CreateQuotationDto {
  @IsUUID('all', { message: 'ID klien tidak valid' })
  clientId: string;

  @IsString()
  @IsNotEmpty({ message: 'Judul penawaran wajib diisi' })
  @MaxLength(200, { message: 'Judul penawaran maksimal 200 karakter' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Lingkup pekerjaan wajib diisi' })
  @MaxLength(5000, { message: 'Lingkup pekerjaan maksimal 5000 karakter' })
  scopeOfWork: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Total nilai penawaran harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Total nilai penawaran harus lebih dari 0' })
  @Max(MONEY_MAX, {
    message: 'Total nilai penawaran melebihi batas yang diizinkan',
  })
  totalAmount: number;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal berlaku tidak valid' })
  validUntil?: string;
}
