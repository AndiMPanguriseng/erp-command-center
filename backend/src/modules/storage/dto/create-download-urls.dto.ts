import { ArrayMaxSize, IsArray, IsString, MaxLength } from 'class-validator';
import { MAX_STORAGE_PATH_LENGTH } from '../../../common/index.js';

export class CreateDownloadUrlsDto {
  @IsArray()
  @ArrayMaxSize(50, { message: 'Maksimal 50 lampiran per permintaan' })
  @IsString({ each: true })
  @MaxLength(MAX_STORAGE_PATH_LENGTH, {
    each: true,
    message: 'Path lampiran tidak valid',
  })
  paths: string[];
}
