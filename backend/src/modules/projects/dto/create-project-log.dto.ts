import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { IsStoragePath } from '../../../common/index.js';

export class CreateProjectLogDto {
  @Type(() => Number)
  @IsInt({ message: 'Persentase progres harus berupa bilangan bulat' })
  @Min(0, { message: 'Persentase progres minimal 0' })
  @Max(100, { message: 'Persentase progres maksimal 100' })
  progressPercent: number;

  @IsString()
  @IsNotEmpty({ message: 'Catatan progres wajib diisi' })
  @MaxLength(2000, { message: 'Catatan progres maksimal 2000 karakter' })
  notes: string;

  @IsOptional()
  @IsStoragePath({ folder: 'progress' })
  beforePhotoUrl?: string;

  @IsOptional()
  @IsStoragePath({ folder: 'progress' })
  photoUrl?: string;

  @IsOptional()
  @IsArray({ message: 'Daftar item checklist harus berupa array' })
  @ArrayMaxSize(50, { message: 'Maksimal 50 item checklist' })
  @IsUUID('all', { each: true, message: 'ID item checklist tidak valid' })
  checkedItemIds?: string[];
}
