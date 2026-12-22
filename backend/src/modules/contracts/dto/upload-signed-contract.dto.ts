import { IsStoragePath } from '../../../common/index.js';

export class UploadSignedContractDto {
  @IsStoragePath({
    message:
      'Dokumen bertanda tangan harus berupa path objek storage yang valid',
  })
  signedDocUrl: string;
}
