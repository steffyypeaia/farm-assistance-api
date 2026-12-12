
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Req,
} from '@nestjs/common';

import { SupplyItemsService } from './supply-items.service';
import { CreateSupplyItemDto } from './dto/create-supply-item.dto';
import { UpdateSupplyItemDto } from './dto/update-supply-item.dto';
import { RequirePermission } from '../auth/decorators';

@Controller('supply-items')
export class SupplyItemsController {
  constructor(
    private readonly supplyItemsService: SupplyItemsService,
  ) {}

  @Post()
  @RequirePermission('supply-items:create')
  create(
    @Body() dto: CreateSupplyItemDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.supplyItemsService.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('supply-items:read')
  findAll() {
    return this.supplyItemsService.findAll();
  }

  @Get(':id')
  @RequirePermission('supply-items:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.supplyItemsService.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('supply-items:update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSupplyItemDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.supplyItemsService.update(
      id,
      dto,
      req.user.id,
    );
  }

  @Delete(':id')
  @RequirePermission('supply-items:delete')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.supplyItemsService.remove(id, req.user.id);
  }
}
