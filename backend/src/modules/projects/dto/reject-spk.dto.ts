import { IsString, MaxLength, MinLength } from 'class-validator';

export class RejectSpkDto {
  @IsString({ message: 'Alasan penolakan harus berupa teks' })
  @MinLength(3, { message: 'Alasan penolakan minimal 3 karakter' })
  @MaxLength(1000, { message: 'Alasan penolakan maksimal 1000 karakter' })
  rejectionReason: string;
}
