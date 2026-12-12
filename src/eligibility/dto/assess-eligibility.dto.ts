
import { IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class AssessEligibilityDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  farmerId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  programId: number;
}
