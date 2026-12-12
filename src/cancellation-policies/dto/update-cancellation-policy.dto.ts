
import {
  IsInt, IsString, IsNotEmpty, IsDate, IsOptional,
  IsBoolean, Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateCancellationPolicyDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  programId?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  policyText?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  effectiveDate?: Date;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
