import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class CreateContractFromQuotationDto {
  @IsOptional()
  @IsString({ message: 'Syarat dan ketentuan harus berupa teks' })
  termsAndCond?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Nilai kontrak harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Nilai kontrak harus lebih dari 0' })
  totalValue?: number;
}
