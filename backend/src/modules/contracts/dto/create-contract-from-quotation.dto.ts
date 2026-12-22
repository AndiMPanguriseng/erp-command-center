import { Type } from 'class-transformer';
import {
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
} from 'class-validator';
import { MONEY_MAX } from '../../../common/index.js';

export class CreateContractFromQuotationDto {
  @IsOptional()
  @IsString({ message: 'Syarat dan ketentuan harus berupa teks' })
  @MaxLength(10000, {
    message: 'Syarat dan ketentuan maksimal 10000 karakter',
  })
  termsAndCond?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Nilai kontrak harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Nilai kontrak harus lebih dari 0' })
  @Max(MONEY_MAX, { message: 'Nilai kontrak melebihi batas yang diizinkan' })
  totalValue?: number;
}
