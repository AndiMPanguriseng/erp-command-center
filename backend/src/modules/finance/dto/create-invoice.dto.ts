import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsUUID,
} from 'class-validator';

export class CreateInvoiceDto {
  @IsUUID('all', { message: 'ID proyek tidak valid' })
  @IsNotEmpty({ message: 'Proyek wajib dipilih' })
  projectId: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Nominal tagihan harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Nominal tagihan harus lebih dari 0' })
  amount: number;

  @IsDateString({}, { message: 'Format tanggal jatuh tempo tidak valid' })
  dueDate: string;
}
