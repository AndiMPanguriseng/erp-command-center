import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { ClientType } from '../../../generated/prisma/enums.js';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama perusahaan wajib diisi' })
  companyName: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama kontak PIC wajib diisi' })
  contactPerson: string;

  @IsString()
  @IsNotEmpty({ message: 'Nomor telepon wajib diisi' })
  phone: string;

  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid' })
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsEnum(ClientType, { message: 'Tipe klien tidak valid' })
  type?: ClientType;

  @IsOptional()
  @IsUUID('all', { message: 'ID sales tidak valid' })
  assignedSalesId?: string;
}
