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
import { MONEY_MAX } from '../../../common/index.js';

export class CreateInvoiceDto {
  @IsUUID('all', { message: 'ID proyek tidak valid' })
  @IsNotEmpty({ message: 'Proyek wajib dipilih' })
  projectId: string;

  @IsOptional()
  @IsString()
  @MaxLength(80, { message: 'Label termin maksimal 80 karakter' })
  termLabel?: string;

  @IsOptional()
  @Type(() => Number)
  @IsIn([0, 11], { message: 'Tarif PPN harus 0% atau 11%' })
  taxRate?: number;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Nominal tagihan harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Nominal tagihan harus lebih dari 0' })
  @Max(MONEY_MAX, { message: 'Nominal tagihan melebihi batas yang diizinkan' })
  amount: number;

  @IsDateString({}, { message: 'Format tanggal jatuh tempo tidak valid' })
  dueDate: string;
}
