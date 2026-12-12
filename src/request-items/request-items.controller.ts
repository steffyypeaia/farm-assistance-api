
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

import { RequestItemsService } from './request-items.service';
import { CreateRequestItemDto } from './dto/create-request-item.dto';
import { UpdateRequestItemDto } from './dto/update-request-item.dto';
import { RequirePermission } from '../auth/decorators';

@Controller('request-items')
export class RequestItemsController {
  constructor(private readonly service: RequestItemsService) {}

  @Post()
  @RequirePermission('requests:create')
  create(
    @Body() dto: CreateRequestItemDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('requests:read')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('requests:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('requests:update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRequestItemDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @RequirePermission('requests:delete')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.service.remove(id, req.user.id);
  }
}
