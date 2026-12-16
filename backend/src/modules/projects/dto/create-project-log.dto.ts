import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateProjectLogDto {
  @Type(() => Number)
  @IsInt({ message: 'Persentase progres harus berupa bilangan bulat' })
  @Min(0, { message: 'Persentase progres minimal 0' })
  @Max(100, { message: 'Persentase progres maksimal 100' })
  progressPercent: number;

  @IsString()
  @IsNotEmpty({ message: 'Catatan progres wajib diisi' })
  notes: string;

  @IsOptional()
  @IsString()
  photoUrl?: string;
}
