import { IsUrl } from 'class-validator';

export class UploadSignedContractDto {
  @IsUrl(
    { require_protocol: true, require_tld: false },
    { message: 'URL dokumen bertanda tangan tidak valid' },
  )
  signedDocUrl: string;
}
