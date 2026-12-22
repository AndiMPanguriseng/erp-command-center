import {
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { STORAGE_FOLDERS, type StorageFolder } from '../../../common/index.js';

const FILE_NAME_PATTERN = /^[^\\/]+\.(?:pdf|jpe?g|png|webp)$/i;

export class CreateUploadTicketDto {
  @IsIn(Object.keys(STORAGE_FOLDERS), {
    message: 'Folder unggahan tidak valid',
  })
  folder: StorageFolder;

  @IsString()
  @MaxLength(255, { message: 'Nama file maksimal 255 karakter' })
  @Matches(FILE_NAME_PATTERN, {
    message: 'Ekstensi file tidak diizinkan',
  })
  fileName: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  contentType?: string;
}
