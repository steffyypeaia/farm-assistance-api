
import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsOptional,
  IsBoolean,
  IsNumber,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateFarmerDto {
  @IsInt()
  @Min(1)
  @Type(() => Number)
  barangayId: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  farmerNo: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  lastName: string;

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
}
