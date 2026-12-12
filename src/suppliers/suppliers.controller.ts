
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

import { SuppliersService } from './suppliers.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { RequirePermission } from '../auth/decorators';

@Controller('suppliers')
export class SuppliersController {
  constructor(
    private readonly suppliersService: SuppliersService,
  ) {}

  @Post()
  @RequirePermission('suppliers:create')
  create(
    @Body() dto: CreateSupplierDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.suppliersService.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('suppliers:read')
  findAll() {
    return this.suppliersService.findAll();
  }

  @Get(':id')
  @RequirePermission('suppliers:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.suppliersService.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('suppliers:update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSupplierDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.suppliersService.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @RequirePermission('suppliers:delete')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.suppliersService.remove(id, req.user.id);
  }
}
