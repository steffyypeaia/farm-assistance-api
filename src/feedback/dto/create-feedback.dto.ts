
import {
  IsInt, IsString, IsOptional, Min, Max,
} from 'class-validator';

export class CreateFeedbackDto {
  @IsInt()
  @Min(1)
  requestId: number;

  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsOptional()
  @IsString()
  comments?: string;
}
