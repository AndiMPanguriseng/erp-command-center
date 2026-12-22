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

export class CreatePaymentDto {
  @IsUUID('all', { message: 'ID tagihan tidak valid' })
  @IsNotEmpty({ message: 'Tagihan wajib dipilih' })
  invoiceId: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Nominal pembayaran harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Nominal pembayaran harus lebih dari 0' })
  @Max(MONEY_MAX, {
    message: 'Nominal pembayaran melebihi batas yang diizinkan',
  })
  amountPaid: number;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal pembayaran tidak valid' })
  paymentDate?: string;

  @IsString()
  @IsNotEmpty({ message: 'Metode pembayaran wajib diisi' })
  @MaxLength(100, { message: 'Metode pembayaran maksimal 100 karakter' })
  method: string;

  @IsOptional()
  @IsStoragePath()
  proofUrl?: string;
}
