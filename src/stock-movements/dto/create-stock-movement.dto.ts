
import {
  IsInt,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateStockMovementDto {
  @IsInt()
  @Min(1)
  supplyItemId: number;

  @IsString()
  @IsNotEmpty()
  @IsIn(['in', 'adjust'])
  movementType: string;

  @IsInt()
  @Min(0)
  quantity: number;

  @ValidateIf((dto) => dto.movementType === 'adjust' || dto.remarks !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  remarks?: string;
}
