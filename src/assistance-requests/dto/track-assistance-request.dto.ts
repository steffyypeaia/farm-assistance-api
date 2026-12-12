
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  Matches,
} from 'class-validator';

export class TrackAssistanceRequestDto {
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
}
