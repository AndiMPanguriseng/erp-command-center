import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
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

export const MEP_EXPENSE_CATEGORIES = [
  'SPAREPART',
  'CONSUMABLES',
  'EQUIPMENT_RENTAL',
  'TRANSPORT',
  'SUBCONTRACTOR',
  'OTHER',
] as const;

export type MepExpenseCategory = (typeof MEP_EXPENSE_CATEGORIES)[number];

export class CreateExpenseDto {
  @IsUUID('all', { message: 'ID proyek tidak valid' })
  projectId: string;

  @IsString()
  @IsIn(MEP_EXPENSE_CATEGORIES, {
    message:
      'Kategori biaya harus salah satu dari SPAREPART, CONSUMABLES, EQUIPMENT_RENTAL, TRANSPORT, SUBCONTRACTOR, atau OTHER',
  })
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
