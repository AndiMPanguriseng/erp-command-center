import { IsNotEmpty, IsString } from 'class-validator';

export class RejectContractDto {
  @IsString()
  @IsNotEmpty({ message: 'Alasan penolakan wajib diisi' })
  rejectionReason: string;
}
