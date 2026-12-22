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
import { IsStoragePath, MONEY_MAX } from '../../../common/index.js';

export class CreateExpenseDto {
  @IsUUID('all', { message: 'ID proyek tidak valid' })
  projectId: string;

  @IsString()
  @IsNotEmpty({ message: 'Kategori biaya wajib diisi' })
  @MaxLength(100, { message: 'Kategori biaya maksimal 100 karakter' })
  category: string;

  @IsString()
  @IsNotEmpty({ message: 'Deskripsi biaya wajib diisi' })
  @MaxLength(1000, { message: 'Deskripsi biaya maksimal 1000 karakter' })
  description: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Nominal biaya harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Nominal biaya harus lebih dari 0' })
  @Max(MONEY_MAX, { message: 'Nominal biaya melebihi batas yang diizinkan' })
  amount: number;

  @IsOptional()
  @IsStoragePath()
  receiptUrl?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal biaya tidak valid' })
  expenseDate?: string;
}
