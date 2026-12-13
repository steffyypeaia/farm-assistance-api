
import {
  IsInt, IsString, IsEmail, IsNotEmpty, MinLength,
  MaxLength, Min,
} from 'class-validator';

export class CreateUserDto {
  @IsInt()
  @Min(1)
  roleId: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName: string;

  @IsEmail()
  @MaxLength(100)
  email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(20)
  password: string;
}
