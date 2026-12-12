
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

import { BarangaysService } from './barangays.service';
import { CreateBarangayDto } from './dto/create-barangay.dto';
import { UpdateBarangayDto } from './dto/update-barangay.dto';
import { RequirePermission } from '../auth/decorators';

@Controller('barangays')
export class BarangaysController {
  constructor(
    private readonly barangaysService: BarangaysService,
  ) {}

  // CREATE
  @Post()
  @RequirePermission('barangays:create')
  create(
    @Body() dto: CreateBarangayDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.barangaysService.create(dto, req.user.id);
  }

  // READ ALL
  @Get()
  @RequirePermission('barangays:read')
  findAll() {
    return this.barangaysService.findAll();
  }

  // READ ONE
  @Get(':id')
  @RequirePermission('barangays:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.barangaysService.findOne(id);
  }

  // UPDATE
  @Patch(':id')
  @RequirePermission('barangays:update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBarangayDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.barangaysService.update(
      id,
      dto,
      req.user.id,
    );
  }

  // DELETE
  @Delete(':id')
  @RequirePermission('barangays:delete')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.barangaysService.remove(id, req.user.id);
  }
}
