
import { IsInt, IsOptional, Min } from 'class-validator';

export class UpdateRequestItemDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  quantityRequested?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  quantityApproved?: number;
}
