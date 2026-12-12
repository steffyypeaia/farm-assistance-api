
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateAuthorizationPolicyDto {
  @IsOptional()
  @IsBoolean()
  isGranted?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  description?: string;
}
