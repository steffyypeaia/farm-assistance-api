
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

import { FarmersService } from './farmers.service';
import { CreateFarmerDto } from './dto/create-farmer.dto';
import { UpdateFarmerDto } from './dto/update-farmer.dto';
import { RequirePermission } from '../auth/decorators';

@Controller('farmers')
export class FarmersController {
  constructor(private readonly farmersService: FarmersService) {}

  // CREATE FARMER
  @Post()
  @RequirePermission('farmers:create')
  create(
    @Body() dto: CreateFarmerDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.farmersService.create(dto, req.user.id);
  }

  // GET ALL FARMERS
  @Get()
  @RequirePermission('farmers:read')
  findAll() {
    return this.farmersService.findAll();
  }

  // GET FARMER BY ID
  @Get(':id')
  @RequirePermission('farmers:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.farmersService.findOne(id);
  }

  // UPDATE FARMER
  @Patch(':id')
  @RequirePermission('farmers:update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFarmerDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.farmersService.update(id, dto, req.user.id);
  }

  // DELETE FARMER (SOFT DELETE)
  @Delete(':id')
  @RequirePermission('farmers:delete')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.farmersService.remove(id, req.user.id);
  }
}
