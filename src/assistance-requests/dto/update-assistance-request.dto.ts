
import {
  IsInt,
  IsOptional,
  IsString,
  IsNotEmpty,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateAssistanceRequestDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  farmerId?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  programId?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  remarks?: string;
}
