
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { DistributionItemsService } from './distribution-items.service';
import { RequirePermission } from '../auth/decorators';

@Controller('distribution-items')
export class DistributionItemsController {
  constructor(private readonly service: DistributionItemsService) {}

  @Get()
  @RequirePermission('distributions:read')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('distributions:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }
}
