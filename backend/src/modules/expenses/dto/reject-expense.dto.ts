import { IsNotEmpty, IsString } from 'class-validator';

export class RejectExpenseDto {
  @IsString()
  @IsNotEmpty({ message: 'Alasan penolakan wajib diisi' })
  rejectionReason: string;
}
