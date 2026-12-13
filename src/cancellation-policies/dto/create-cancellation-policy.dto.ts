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

export class CreateCancellationPolicyDto {
  @IsInt()
  @Min(1)
  programId: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  policyText: string;

  @IsDate()
  @Type(() => Date)
  effectiveDate: Date;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}