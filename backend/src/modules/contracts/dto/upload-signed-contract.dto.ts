import { IsStoragePath } from '../../../common/index.js';

export class UploadSignedContractDto {
  @IsStoragePath({
    folder: 'contracts',
    message:
      'Dokumen bertanda tangan harus berupa path objek storage yang valid',
  })
  signedDocUrl: string;
}
