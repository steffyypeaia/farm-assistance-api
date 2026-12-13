import {
  IsInt,
  IsString,
  IsNotEmpty,
  IsDate,
  IsOptional,
  IsBoolean,
  MaxLength,
  Min,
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
  @MaxLength(5000)
  policyText?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  effectiveDate?: Date;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}