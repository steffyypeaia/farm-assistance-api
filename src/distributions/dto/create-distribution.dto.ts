
import {
  IsInt,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsIn,
  MaxLength,
  ValidateNested,
  ArrayMinSize,
  IsArray,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

class DistributionItemInput {
  @IsInt()
  @Min(1)
  supplyItemId: number;

  @IsInt()
  @Min(1)
  quantityReleased: number;
}

export class CreateDistributionDto {
  @IsInt()
  @Min(1)
  requestId: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  receivedByName: string;

  @IsOptional()
  @IsIn(['FARMER', 'REPRESENTATIVE'])
  recipientType?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  representativeRelationship?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  representativeContactNo?: string;

  @IsOptional()
  @IsIn([
    'SIGNED_LETTER',
    'PHONE_CONFIRMATION',
    'OTHER_APPROVED_METHOD',
  ])
  authorizationMethod?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  authorizationRemarks?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  remarks?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DistributionItemInput)
  items: DistributionItemInput[];
}
