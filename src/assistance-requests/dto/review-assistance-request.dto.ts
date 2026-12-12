
import {
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class ReviewAssistanceRequestDto {
  @IsIn(['approved', 'rejected'])
  status: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  remarks?: string;
}
