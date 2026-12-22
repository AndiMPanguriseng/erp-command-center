import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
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
  @IsStoragePath()
  photoUrl?: string;
}
