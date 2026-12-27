import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { MONEY_MAX } from '../../../common/index.js';
import { ServiceType } from '../../../generated/prisma/enums.js';

export class ProjectChecklistItemInputDto {
  @IsOptional()
  @IsString()
  @MaxLength(80, { message: 'Tag unit maksimal 80 karakter' })
  unitTag?: string;

  @IsString()
  @IsNotEmpty({ message: 'Item checklist teknis wajib diisi' })
  @MaxLength(200, { message: 'Item checklist maksimal 200 karakter' })
  label: string;
}

export class CreateProjectDto {
  @IsOptional()
  @IsUUID('all', { message: 'ID kontrak tidak valid' })
  contractId?: string;

  @IsOptional()
  @IsUUID('all', { message: 'ID klien tidak valid' })
  clientId?: string;

  @IsOptional()
  @IsUUID('all', { message: 'ID PIC lapangan tidak valid' })
  fieldLeadId?: string;

  @IsOptional()
  @IsEnum(ServiceType, {
    message: 'Tipe layanan harus INSTALLATION atau PREVENTIVE_MAINTENANCE',
  })
  serviceType?: ServiceType;

  @IsString()
  @IsNotEmpty({ message: 'Judul proyek wajib diisi' })
  @MaxLength(200, { message: 'Judul proyek maksimal 200 karakter' })
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'Ringkasan unit maksimal 300 karakter' })
  unitSummary?: string;

  @IsOptional()
  @IsArray({ message: 'Checklist teknis harus berupa array' })
  @ArrayMaxSize(50, { message: 'Maksimal 50 item checklist per SPK' })
  @ValidateNested({ each: true })
  @Type(() => ProjectChecklistItemInputDto)
  checklistItems?: ProjectChecklistItemInputDto[];

  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Nilai kontrak harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Nilai kontrak harus lebih dari 0' })
  @Max(MONEY_MAX, { message: 'Nilai kontrak melebihi batas yang diizinkan' })
  contractValue?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Estimasi biaya harus berupa angka yang valid' },
  )
  @Min(0, { message: 'Estimasi biaya tidak boleh negatif' })
  @Max(MONEY_MAX, { message: 'Estimasi biaya melebihi batas yang diizinkan' })
  estimatedCost?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Alamat lokasi maksimal 500 karakter' })
  locationAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Provinsi maksimal 100 karakter' })
  province?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Kota maksimal 100 karakter' })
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
