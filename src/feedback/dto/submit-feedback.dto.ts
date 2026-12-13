
import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsOptional,
  MaxLength,
  Matches,
  Min,
  Max,
} from 'class-validator';

export class SubmitFeedbackDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  trackingNumber: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{8}$/, {
    message: 'Security PIN must be exactly 8 digits',
  })
  securityPin: string;

  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comments?: string;
}
