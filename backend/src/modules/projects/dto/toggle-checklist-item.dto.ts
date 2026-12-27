import { IsBoolean } from 'class-validator';

export class ToggleChecklistItemDto {
  @IsBoolean({ message: 'Status centang checklist harus berupa boolean' })
  isChecked: boolean;
}
