import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class RejectExpenseDto {
  @IsString()
  @IsNotEmpty({ message: 'Alasan penolakan wajib diisi' })
  @MaxLength(1000, { message: 'Alasan penolakan maksimal 1000 karakter' })
  rejectionReason: string;
}
