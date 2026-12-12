
import {
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class VerifyEligibilityDto {
  @IsIn(['ELIGIBLE', 'INELIGIBLE'])
  status: 'ELIGIBLE' | 'INELIGIBLE';

  @IsOptional()
  @IsString()
  @MaxLength(255)
  manualRemarks?: string;
}
