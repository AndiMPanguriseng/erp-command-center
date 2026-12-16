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
  amountPaid: number;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal pembayaran tidak valid' })
  paymentDate?: string;

  @IsString()
  @IsNotEmpty({ message: 'Metode pembayaran wajib diisi' })
  method: string;

  @IsOptional()
  @IsString()
  proofUrl?: string;
}
