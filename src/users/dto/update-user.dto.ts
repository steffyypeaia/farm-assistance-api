
import {
  IsInt, IsString, IsEmail, IsOptional, IsNotEmpty,
  MinLength, MaxLength, IsBoolean, Min,
} from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  roleId?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(100)
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  @MaxLength(20)
  password?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
