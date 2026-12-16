import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class ApproveSpkDto {
  @IsUUID('all', { message: 'ID PIC lapangan tidak valid' })
  @IsNotEmpty({ message: 'PIC lapangan wajib dipilih' })
  fieldLeadId: string;
}
