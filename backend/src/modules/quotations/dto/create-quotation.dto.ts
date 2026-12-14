import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateQuotationDto {
  @IsUUID('all', { message: 'ID klien tidak valid' })
  clientId: string;

  @IsString()
  @IsNotEmpty({ message: 'Judul penawaran wajib diisi' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Lingkup pekerjaan wajib diisi' })
  scopeOfWork: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Total nilai penawaran harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Total nilai penawaran harus lebih dari 0' })
  totalAmount: number;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal berlaku tidak valid' })
  validUntil?: string;
}
