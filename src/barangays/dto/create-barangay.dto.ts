import {
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

export class CreateBarangayDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  municipality: string;
}