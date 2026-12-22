import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { ClientType } from '../../../generated/prisma/enums.js';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama perusahaan wajib diisi' })
  @MaxLength(200, { message: 'Nama perusahaan maksimal 200 karakter' })
  companyName: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama kontak PIC wajib diisi' })
  @MaxLength(150, { message: 'Nama kontak maksimal 150 karakter' })
  contactPerson: string;

  @IsString()
  @IsNotEmpty({ message: 'Nomor telepon wajib diisi' })
  @MaxLength(30, { message: 'Nomor telepon maksimal 30 karakter' })
  phone: string;

  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid' })
  @MaxLength(254, { message: 'Email maksimal 254 karakter' })
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Alamat maksimal 500 karakter' })
  address?: string;

  @IsOptional()
  @IsEnum(ClientType, { message: 'Tipe klien tidak valid' })
  type?: ClientType;

  @IsOptional()
  @IsUUID('all', { message: 'ID sales tidak valid' })
  assignedSalesId?: string;
}
