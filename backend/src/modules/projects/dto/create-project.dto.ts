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
  Min,
} from 'class-validator';

export class CreateProjectDto {
  @IsOptional()
  @IsUUID('all', { message: 'ID kontrak tidak valid' })
  contractId?: string;

  @IsOptional()
  @IsUUID('all', { message: 'ID klien tidak valid' })
  clientId?: string;

  @IsString()
  @IsNotEmpty({ message: 'Judul proyek wajib diisi' })
  title: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Nilai kontrak harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Nilai kontrak harus lebih dari 0' })
  contractValue?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Estimasi biaya harus berupa angka yang valid' },
  )
  @Min(0, { message: 'Estimasi biaya tidak boleh negatif' })
  estimatedCost?: number;

  @IsOptional()
  @IsString()
  locationAddress?: string;

  @IsOptional()
  @IsString()
  province?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Latitude harus berupa angka' })
  @Min(-90, { message: 'Latitude minimal -90' })
  @Max(90, { message: 'Latitude maksimal 90' })
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Longitude harus berupa angka' })
  @Min(-180, { message: 'Longitude minimal -180' })
  @Max(180, { message: 'Longitude maksimal 180' })
  longitude?: number;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal mulai tidak valid' })
  startDate?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Format deadline tidak valid' })
  deadline?: string;
}
