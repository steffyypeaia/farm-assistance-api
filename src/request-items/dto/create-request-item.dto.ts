
import { IsInt, Min } from 'class-validator';

export class CreateRequestItemDto {
  @IsInt()
  @Min(1)
  requestId: number;

  @IsInt()
  @Min(1)
  supplyItemId: number;

  @IsInt()
  @Min(1)
  quantityRequested: number;
}