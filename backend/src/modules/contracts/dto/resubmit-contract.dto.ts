import { Type } from 'class-transformer';
import {
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { MONEY_MAX } from '../../../common/index.js';

export class ResubmitContractDto {
  @IsOptional()
  @IsString({ message: 'Syarat dan ketentuan harus berupa teks' })
  @MinLength(5, { message: 'Syarat dan ketentuan minimal 5 karakter' })
  @MaxLength(5000, {
    message: 'Syarat dan ketentuan maksimal 5000 karakter',
  })
  termsAndCond?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Nilai kontrak harus berupa angka yang valid' },
  )
  @Min(1, { message: 'Nilai kontrak minimal 1' })
  @Max(MONEY_MAX, { message: 'Nilai kontrak melebihi batas yang diizinkan' })
  totalValue?: number;
}
