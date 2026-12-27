import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { MONEY_MAX } from '../../../common/index.js';
import { RabItemCategory, ServiceType } from '../../../generated/prisma/enums.js';

export class CreateQuotationItemDto {
  @IsEnum(RabItemCategory, {
    message: 'Kategori item RAB harus JASA atau MATERIAL',
  })
  category: RabItemCategory;

  @IsString()
  @IsNotEmpty({ message: 'Deskripsi item RAB wajib diisi' })
  @MaxLength(300, { message: 'Deskripsi item RAB maksimal 300 karakter' })
  description: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Kuantitas item harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Kuantitas item harus lebih dari 0' })
  @Max(1_000_000, { message: 'Kuantitas item terlalu besar' })
  quantity: number;

  @IsString()
  @IsNotEmpty({ message: 'Satuan item wajib diisi' })
  @MaxLength(30, { message: 'Satuan item maksimal 30 karakter' })
  unit: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Harga satuan harus berupa angka yang valid' },
  )
  @Min(0, { message: 'Harga satuan tidak boleh negatif' })
  @Max(MONEY_MAX, { message: 'Harga satuan melebihi batas yang diizinkan' })
  unitPrice: number;
}

export class CreateQuotationDto {
  @IsUUID('all', { message: 'ID klien tidak valid' })
  clientId: string;

  @IsOptional()
  @IsEnum(ServiceType, {
    message: 'Tipe layanan harus INSTALLATION atau PREVENTIVE_MAINTENANCE',
  })
  serviceType?: ServiceType;

  @IsString()
  @IsNotEmpty({ message: 'Judul penawaran wajib diisi' })
  @MaxLength(200, { message: 'Judul penawaran maksimal 200 karakter' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Lingkup pekerjaan wajib diisi' })
  @MaxLength(5000, { message: 'Lingkup pekerjaan maksimal 5000 karakter' })
  scopeOfWork: string;

  @IsOptional()
  @Type(() => Number)
  @IsIn([0, 11], { message: 'Tarif PPN harus 0% atau 11%' })
  taxRate?: number;

  @IsOptional()
  @IsArray({ message: 'Daftar item RAB harus berupa array' })
  @ArrayMaxSize(100, { message: 'Maksimal 100 item RAB per penawaran' })
  @ValidateNested({ each: true })
  @Type(() => CreateQuotationItemDto)
  items?: CreateQuotationItemDto[];

  @ValidateIf((o: CreateQuotationDto) => !o.items || o.items.length === 0)
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Total nilai penawaran harus berupa angka yang valid' },
  )
  @IsPositive({ message: 'Total nilai penawaran harus lebih dari 0' })
  @Max(MONEY_MAX, {
    message: 'Total nilai penawaran melebihi batas yang diizinkan',
  })
  totalAmount?: number;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal berlaku tidak valid' })
  validUntil?: string;
}
