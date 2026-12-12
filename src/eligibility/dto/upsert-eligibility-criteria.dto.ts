
import {
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpsertEligibilityCriteriaDto {
  @IsOptional()
  @IsString()
  @MaxLength(60)
  requiredCrop?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  minimumFarmSizeHa?: number;
}
