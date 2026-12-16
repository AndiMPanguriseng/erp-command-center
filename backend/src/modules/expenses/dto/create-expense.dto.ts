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

export class CreateExpenseDto {
  @IsUUID('all', { message: 'ID proyek tidak valid' })
  projectId: string;

  @IsString()
  @IsNotEmpty({ message: 'Kategori biaya wajib diisi' })
  category: string;

  @IsString()
  @IsNotEmpty({ message: 'Deskripsi biaya wajib diisi' })
  description: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Nominal biaya harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Nominal biaya harus lebih dari 0' })
  amount: number;

  @IsOptional()
  @IsString()
  receiptUrl?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal biaya tidak valid' })
  expenseDate?: string;
}
