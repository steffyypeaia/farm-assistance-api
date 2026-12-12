
import {
  IsString,
  IsOptional,
  IsInt,
  IsBoolean,
  IsNumber,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateFarmerDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  barangayId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  farmerNo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  lastName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  contactNo?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  farmSizeHa?: number;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  mainCrop?: string;

  @IsOptional()
  @IsBoolean()
  consentGiven?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
